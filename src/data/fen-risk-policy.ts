export type FenRiskLevel = "Muy Alto" | "Alto" | "Moderado" | "No especificado";

export interface FenOfficeRiskEntry {
  establecimiento: string;
  oficina: string;
  region: string;
  nivelRiesgo: Exclude<FenRiskLevel, "No especificado">;
}

export const FEN_LOCALITY_RISK: Record<string, FenOfficeRiskEntry> = {
  azangaro: {
    establecimiento: "OFICINA - AZANGARO",
    oficina: "OFICINA - AZANGARO",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  asillo: {
    establecimiento: "OFICINA - ASILLO",
    oficina: "OFICINA - ASILLO",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  ayaviri: {
    establecimiento: "OFICINA - AYAVIRI",
    oficina: "OFICINA - AYAVIRI",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  huancane: {
    establecimiento: "OFICINA - HUANCANE",
    oficina: "OFICINA - HUANCANE",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  taraco: {
    establecimiento: "OFICINA - TARACO",
    oficina: "OFICINA - TARACO",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  moho: {
    establecimiento: "EOB MOHO",
    oficina: "OFICINA - HUANCANE",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  putina: {
    establecimiento: "EOB PUTINA",
    oficina: "OFICINA - HUANCANE",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Muy Alto",
  },
  macusani: {
    establecimiento: "OFICINA - MACUSANI",
    oficina: "OFICINA - MACUSANI",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Alto",
  },
  coasa: {
    establecimiento: "EOB COASA",
    oficina: "OFICINA - MACUSANI",
    region: "REGIÓN PUNO NORTE",
    nivelRiesgo: "Alto",
  },
  sicuani: {
    establecimiento: "OFICINA - SICUANI",
    oficina: "OFICINA - SICUANI",
    region: "REGION CUSCO",
    nivelRiesgo: "Alto",
  },
  livitaca: {
    establecimiento: "EOB LIVITACA",
    oficina: "OFICINA - SICUANI",
    region: "REGION CUSCO",
    nivelRiesgo: "Alto",
  },
  santo_tomas: {
    establecimiento: "OFICINA - SANTO TOMAS",
    oficina: "OFICINA - SANTO TOMAS",
    region: "REGION CUSCO",
    nivelRiesgo: "Alto",
  },
  espinar: {
    establecimiento: "OFICINA - ESPINAR",
    oficina: "OFICINA - ESPINAR",
    region: "REGION CUSCO",
    nivelRiesgo: "Alto",
  },
  ocongate: {
    establecimiento: "EOB OCONGATE",
    oficina: "OFICINA - ARICA URCOS",
    region: "REGION CUSCO",
    nivelRiesgo: "Alto",
  },
};

export interface FenPolicyProfile {
  tierLabel: string;
  rulesSummary: string[];
  checklistItems: { id: string; label: string }[];
  valueActions: { title: string; detail: string }[];
}

export function getFenPolicyProfile(nivel: FenRiskLevel): FenPolicyProfile {
  const isHighTier = nivel === "Muy Alto" || nivel === "Alto";

  if (isHighTier) {
    return {
      tierLabel: `Exposición ${nivel}`,
      rulesSummary: [
        "Tope base: hasta 50% del costo de producción (sube a 60% con Seguro Agrícola en clientes reconocidos, máximo S/ 85 mil).",
        "Créditos agropecuarios nuevos mayores a S/ 30 mil requieren revisión de Riesgos.",
        "Experiencia mínima de 1 crédito agropecuario; restringido para nuevos bancarizados con predio alquilado.",
        "Seguro agrícola obligatorio y respaldo adicional (ingreso mensual secundario, cultivos escalonados o fiador).",
      ],
      checklistItems: [
        { id: "agua", label: "Disponibilidad de agua (riego, cocha, manantial o abrevadero)" },
        { id: "forraje", label: "Forraje o alimento almacenado para ganado (heno, ensilaje, rastrojo)" },
        { id: "instalacion", label: "Avance real de instalación del cultivo o estado del hato" },
        { id: "respaldo", label: "Actividad secundaria mensual, cultivos escalonados o fiador" },
      ],
      valueActions: [
        {
          title: "Ampliar de 50% a 60% con Seguro Agrícola",
          detail: "Protege la campaña del cliente ante sequía o helada y le permite acceder a mayor financiamiento y plazo.",
        },
        {
          title: "Estructurar con ingreso paralelo",
          detail: "Sumar ingresos mensuales (leche, engorde, comercio) o siembras escalonadas para que sí califique sin ahogar su cuota.",
        },
      ],
    };
  }

  return {
    tierLabel: nivel === "Moderado" ? "Exposición Moderada" : "Referencia preventiva FEN",
    rulesSummary: [
      "Financiamiento de hasta 60% del costo de producción del cultivo o hato ganadero.",
      "Créditos agropecuarios nuevos mayores a S/ 40 mil requieren revisión de Riesgos.",
      "Experiencia mínima de 1 crédito agropecuario en Los Andes u otras entidades.",
      "Seguro agrícola obligatorio y al menos una condición complementaria (ingreso mensual, cultivo escalonado o fiador).",
    ],
    checklistItems: [
      { id: "agua", label: "Disponibilidad de agua para campaña o abrevaderos" },
      { id: "forraje", label: "Alimentos almacenados o reservas de forraje" },
      { id: "instalacion", label: "Avance de instalación del cultivo" },
      { id: "respaldo", label: "Ingreso mensual secundario, cultivos escalonados o fiador" },
    ],
    valueActions: [
      {
        title: "Proteger la campaña con Seguro Agrícola",
        detail: "Evita que una eventual caída de lluvias o helada comprometa su capital de trabajo y su historial.",
      },
      {
        title: "Ordenar flujo con ingresos complementarios",
        detail: "Incorporar ingresos secundarios mensuales o cultivos escalonados para sostener cuotas estables.",
      },
    ],
  };
}
