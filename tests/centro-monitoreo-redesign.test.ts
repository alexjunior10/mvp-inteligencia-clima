import { describe, it, expect } from "vitest";
import {
  getMonitoringEvaluation,
  getDroughtLocationDTOs,
  sortEvaluationsByPriority,
  buildOfficeRecommendations,
} from "../src/lib/monitoring-utils";
import {
  aggregateDepartmentRisk,
  clusterMapLocations,
  computeVisibleLabels,
} from "../src/lib/map-clustering";
import type { ClimateRiskDTO, LocationDTO } from "../src/lib/api/types";

const azangaroLoc: LocationDTO = {
  id: "azangaro",
  nombre: "Azángaro",
  slug: "azangaro",
  departamento: "Puno",
  provincia: "Azángaro",
  distrito: "Azángaro",
  latitud: -14.908,
  longitud: -70.1989,
  altitud: 3859,
  altitud_estado: "Validada",
  zona: "Sierra",
  oficina: "Oficina Azángaro",
  fenomeno_principal: "Heladas",
  fenomeno_secundario: "Sequías",
};

const satipoLoc: LocationDTO = {
  id: "satipo",
  nombre: "Satipo",
  slug: "satipo",
  departamento: "Junín",
  provincia: "Satipo",
  distrito: "Satipo",
  latitud: -11.2522,
  longitud: -74.6386,
  altitud: 632,
  altitud_estado: "Validada IGN",
  zona: "Selva Central",
  oficina: "Oficina Satipo",
  fenomeno_principal: "Lluvias",
  fenomeno_secundario: "Sin Fenomeno 2",
};

const mockAzangaroRisks: ClimateRiskDTO[] = [
  {
    localidad_id: "azangaro",
    fenomeno: "Heladas",
    nivel_riesgo_etiqueta: "Alto",
    codigo_resultado: "CALCULADO_OFICIAL",
    genera_alerta: true,
    score: 3.6,
    fecha_critica: "2026-10-01",
    fecha_evaluacion: "2026-10-01",
    valores_utilizados: { tmin: -3.0 },
  },
];

describe("Centro de Monitoreo — Validación de Rediseño y Cobertura", () => {
  it("evalúa Heladas, Lluvias y Sequías de forma independiente sin mezclar niveles", () => {
    const evalHeladas = getMonitoringEvaluation(azangaroLoc, "Heladas", mockAzangaroRisks, 30);
    const evalLluvias = getMonitoringEvaluation(azangaroLoc, "Lluvias", mockAzangaroRisks, 30);
    const evalSequias = getMonitoringEvaluation(azangaroLoc, "Sequías", mockAzangaroRisks, 30);

    expect(evalHeladas.isMonitored).toBe(true);
    expect(evalHeladas.nivel).toBe("Alto");
    expect(evalHeladas.metrics[0].value).toContain("-3.0");

    // No debe heredar riesgo de Heladas cuando se consulta Lluvias
    expect(evalLluvias.isMonitored).toBe(false);
    expect(evalLluvias.nivel).toBe("Sin monitoreo");

    // Sequías usa ERA5 real para Azángaro
    expect(evalSequias.isMonitored).toBe(true);
    expect(evalSequias.nivel).toBe("Muy alto");
    expect(evalSequias.metrics[0].value).toContain("16.2 mm");
  });

  it("no inventa riesgo para nuevas localidades sin reglas calibradas (ej. Satipo)", () => {
    const uncalibratedRisk: ClimateRiskDTO[] = [
      {
        localidad_id: "satipo",
        fenomeno: "Lluvias",
        nivel_riesgo_etiqueta: "No calibrado",
        codigo_resultado: "NO_CALIBRATED_RULE",
        genera_alerta: false,
        score: null,
        fecha_evaluacion: "2026-11-16",
      },
    ];

    const evalLluvias = getMonitoringEvaluation(satipoLoc, "Lluvias", uncalibratedRisk, 30);
    const evalHeladas = getMonitoringEvaluation(satipoLoc, "Heladas", uncalibratedRisk, 30);
    const evalSequias = getMonitoringEvaluation(satipoLoc, "Sequías", uncalibratedRisk, 30);

    expect(evalLluvias.isMonitored).toBe(false);
    expect(evalLluvias.nivel).toBe("No calibrado");
    expect(evalHeladas.isMonitored).toBe(false);
    expect(evalSequias.isMonitored).toBe(false);
  });

  it("ordena por criticidad (Muy alto > Alto > Moderado > Bajo) y deja al final las sin monitoreo", () => {
    const evalMuyAlto = getMonitoringEvaluation(azangaroLoc, "Sequías", [], 30);
    const evalSinMon = getMonitoringEvaluation(satipoLoc, "Sequías", [], 30);
    const sorted = sortEvaluationsByPriority([evalSinMon, evalMuyAlto]);

    expect(sorted[0]?.locality.id).toBe("azangaro");
    expect(sorted[1]?.locality.id).toBe("satipo");
  });

  it("separa recomendaciones para asesor y cliente sin decisiones automáticas de crédito", () => {
    const evalSequia = getMonitoringEvaluation(azangaroLoc, "Sequías", [], 30);
    const recs = buildOfficeRecommendations(evalSequia);

    expect(recs.paraAsesor.length).toBeGreaterThan(0);
    expect(recs.paraCliente.length).toBeGreaterThan(0);
    const allText = [...recs.paraAsesor, ...recs.paraCliente].join(" ").toLowerCase();
    expect(allText).not.toContain("reprogramación automática");
  });

  it("getDroughtLocationDTOs devuelve exactamente las 15 oficinas contempladas para Sequías", () => {
    const droughtLocs = getDroughtLocationDTOs();
    expect(droughtLocs).toHaveLength(15);
    const ids = droughtLocs.map((l) => l.id);
    expect(ids).toContain("huancane");
    expect(ids).toContain("taraco");
    expect(ids).toContain("macusani");
    expect(ids).toContain("sicuani");
    expect(ids).not.toContain("aucayacu");
    expect(ids).not.toContain("satipo");
  });

  it("clustering separa oficinas progresivamente según el zoom y oculta etiquetas a zoom alejado", () => {
    const droughtLocs = getDroughtLocationDTOs();
    const items = droughtLocs.map((loc) => {
      const ev = getMonitoringEvaluation(loc, "Sequías", [], 30);
      return { loc, nivel: ev.nivel, hasActiveRisk: ev.isMonitored };
    });

    const zoomLow = clusterMapLocations(items, 1.0);
    const zoomMid = clusterMapLocations(items, 2.1);
    const zoomHigh = clusterMapLocations(items, 3.0);

    expect(zoomLow.length).toBeLessThan(items.length);
    expect(zoomMid.length).toBeGreaterThanOrEqual(zoomLow.length);
    expect(zoomHigh.length).toBe(items.length);
    expect(zoomHigh.every((c) => !c.isCluster)).toBe(true);

    const labelsLow = computeVisibleLabels(zoomLow, 1.0);
    expect(labelsLow.size).toBe(0);

    const labelsFocused = computeVisibleLabels(zoomHigh, 1.0, "azangaro");
    expect(labelsFocused.has("azangaro")).toBe(true);
  });

  it("aggregateDepartmentRisk no interpola riesgo a departamentos sin oficinas monitoreadas", () => {
    const items = [
      { loc: azangaroLoc, nivel: "Muy alto", hasActiveRisk: true },
      { loc: satipoLoc, nivel: "No calibrado", hasActiveRisk: false },
    ];
    const punoAgg = aggregateDepartmentRisk("PUNO", items);
    const juninAgg = aggregateDepartmentRisk("JUNIN", items);
    const arequipaAgg = aggregateDepartmentRisk("AREQUIPA", items);

    expect(punoAgg?.maxNivel).toBe("Muy alto");
    expect(punoAgg?.monitoredCount).toBe(1);
    expect(juninAgg).toBeNull();
    expect(arequipaAgg).toBeNull();
  });
});

