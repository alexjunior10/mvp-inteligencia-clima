/**
 * Validador de Consistencia y Gobernanza IA basado en Evidencias — ANDES CLIMA (Entregable 4B)
 *
 * Valida respuestas de Gemini para:
 * 1. Borrador del boletín (ContenidoBoletinV2): contrasta cifras meteorológicas,
 *    localidades evaluadas (hasta 29), niveles de riesgo, fechas/vigencias,
 *    recomendaciones aprobadas y evidencias contra `GroundTruthContext`.
 * 2. Curación de publicaciones y artículos de AGROPERÚ Informa: impide que una
 *    noticia editorial se presente como alerta oficial, impide extrapolar
 *    experiencias individuales como afectación general, y verifica trazabilidad.
 */

import type { ContenidoBoletinV2 } from '../../../lib/boletin-contract-v2';
import type { ContenidoBoletin } from '../../../lib/boletines-store';
import type { GroundTruthContext } from './context-builder.service';
import type { PublicationAIEvaluation } from './gemini.service';
import {
  DEFAULT_29_LOCATION_SEEDS,
  normalizePlainText,
  type NormalizedPublicationRecord,
} from './source-normalizer';

export interface ValidationReport {
  esValido: boolean;
  scoreIntegridad: number; // 0.0 a 1.0
  nivelesRiesgoAlteradosDetectados: number;
  localidadesPreservadas: number;
  hallazgosValidados: number;
  noticiasValidadas: number;
  agendaValidada: number;
  camposRestaurados: string[];
  advertencias: string[];
  contenidoSaneado: ContenidoBoletin;
}

export interface PublicationValidationReport {
  esValido: boolean;
  advertencias: string[];
  evaluacionSaneada: PublicationAIEvaluation;
}

function extractMeasurementNumbers(text: string): string[] {
  const matches: string[] = [];
  const regex = /([+-]?\d+(?:\.\d+)?)\s*(?:°\s*c|mm|km\/h|%)/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    matches.push(m[1]!);
  }
  return matches;
}

function buildAllowedMeasurementsSet(v2: ContenidoBoletinV2): Set<string> {
  const allowed = new Set<string>();
  const addFromString = (s?: string | null) => {
    if (!s) return;
    const nums = s.match(/[+-]?\d+(?:\.\d+)?/g);
    if (nums) {
      for (const n of nums) allowed.add(n.replace(/^\+/, ''));
    }
  };

  for (const kpi of v2.pagina2Ejecutivo.kpis) {
    addFromString(kpi.valor);
  }
  for (const est of v2.pagina3Clima.estacionesMapa) {
    if (est.tmin14d !== null) allowed.add(String(est.tmin14d));
    if (est.tmax14d !== null) allowed.add(String(est.tmax14d));
    if (est.ppt14dMm !== null) allowed.add(String(est.ppt14dMm));
    if (est.vientoMax14dKmh !== null && est.vientoMax14dKmh !== undefined) {
      allowed.add(String(est.vientoMax14dKmh));
    }
    if (est.anomaliaSequia30dPct !== null && est.anomaliaSequia30dPct !== undefined) {
      allowed.add(String(est.anomaliaSequia30dPct));
    }
  }
  for (const f of v2.pagina4Impacto.filasTerritoriales) {
    addFromString(f.indicadorFisico);
  }
  allowed.add(String(v2.metadatos.horizontePronostico.dias));
  allowed.add(String(v2.metadatos.cobertura.totalEvaluadas));
  allowed.add(String(v2.metadatos.cobertura.seleccionadasPublicacion));
  return allowed;
}

function detectUnbackedMeasurements(text: string, allowed: Set<string>): string[] {
  const found = extractMeasurementNumbers(text);
  const bad: string[] = [];
  for (const num of found) {
    const clean = num.replace(/^\+/, '');
    if (!allowed.has(clean)) {
      bad.push(num);
    }
  }
  return bad;
}

function detectUnknownLocalities(text: string, evaluatedNamesNorm: Set<string>): string[] {
  const normText = normalizePlainText(text);
  const unknown: string[] = [];
  for (const seed of DEFAULT_29_LOCATION_SEEDS) {
    const nameNorm = normalizePlainText(seed.nombre);
    if (nameNorm && !evaluatedNamesNorm.has(nameNorm)) {
      const wordRegex = new RegExp(`\\b${nameNorm}\\b`, 'i');
      if (wordRegex.test(normText)) {
        unknown.push(seed.nombre);
      }
    }
  }
  return unknown;
}

function detectRiskContradiction(text: string, v2: ContenidoBoletinV2): string | null {
  const normText = normalizePlainText(text);
  const levels = ['muy alto', 'alto', 'moderado', 'medio', 'bajo', 'muy bajo'];

  for (const row of v2.pagina4Impacto.filasTerritoriales) {
    const locNorm = normalizePlainText(row.nombre);
    const actualRiskNorm = normalizePlainText(row.nivelRiesgo);
    if (!locNorm || !normText.includes(locNorm)) continue;

    for (const lvl of levels) {
      if (lvl === actualRiskNorm) continue;
      if (actualRiskNorm === 'muy alto' && lvl === 'alto') continue;
      if (actualRiskNorm === 'muy bajo' && lvl === 'bajo') continue;
      const pattern = new RegExp(`${locNorm}[^.]{0,35}riesgo\\s+${lvl}\\b|\\briesgo\\s+${lvl}[^.]{0,35}${locNorm}`, 'i');
      if (pattern.test(normText)) {
        return `Contradicción de criticidad en '${row.nombre}': el texto afirma riesgo '${lvl}' pero el motor determinístico reporta '${row.nivelRiesgo}'.`;
      }
    }
  }
  return null;
}

function detectProhibitedCreditOrAlertClaims(text: string): string | null {
  if (/(aprobaci[oó]n|rechazo)\s+autom[aá]tic[oa]\s+de\s+cr[eé]dito|pre-?aprobado/i.test(text)) {
    return 'El texto sugiere decisiones automáticas de crédito prohibidas por la gobernanza.';
  }
  return null;
}

export class AIResponseValidator {
  /**
   * Valida y sanea un borrador del boletín contra GroundTruthContext y evidencias.
   */
  static validateAndSanitize(
    rawContenido: ContenidoBoletin,
    groundTruth: GroundTruthContext,
    evidencias?: Array<{ campo: string; fuente: string; respaldo: string }>
  ): ValidationReport {
    const advertencias: string[] = [];
    const camposRestaurados: string[] = [];
    let nivelesAlterados = 0;

    // 1. Blindar Radar Territorial retrocompatible
    const saneadoRadar = groundTruth.radarTerritorial.map((gtItem) => {
      const candidato = rawContenido.radarTerritorial?.find(
        (r) => r.localidadId === gtItem.localidadId || r.nombre.toLowerCase() === gtItem.nombre.toLowerCase()
      );
      if (candidato && candidato.nivelRiesgo !== gtItem.nivelRiesgo) {
        advertencias.push(
          `Intento de alteración de riesgo en '${gtItem.nombre}': generado '${candidato.nivelRiesgo}', restaurado a '${gtItem.nivelRiesgo}'.`
        );
        nivelesAlterados++;
      }
      return { ...gtItem };
    });

    // 2. Validación profunda basada en evidencias sobre ContenidoBoletinV2
    const gtV2 = groundTruth.v2;
    const rawV2 = rawContenido.v2;
    let saneadoV2: ContenidoBoletinV2 = gtV2;

    if (rawV2) {
      const allowedNumbers = buildAllowedMeasurementsSet(gtV2);
      const evaluatedNamesNorm = new Set(
        gtV2.metadatos.cobertura.localidadesEvaluadas.map((l) => normalizePlainText(l.nombre))
      );

      const validateNarrativeField = (fieldName: string, generated: string, fallback: string): string => {
        if (!generated || !generated.trim()) return fallback;
        if (generated.trim() === fallback.trim()) return fallback;

        const unbackedNums = detectUnbackedMeasurements(generated, allowedNumbers);
        if (unbackedNums.length > 0) {
          advertencias.push(
            `Cifra sin respaldo en '${fieldName}' (${unbackedNums.join(', ')}): restaurado al fallback determinístico.`
          );
          camposRestaurados.push(fieldName);
          return fallback;
        }

        const unknownLocs = detectUnknownLocalities(generated, evaluatedNamesNorm);
        if (unknownLocs.length > 0) {
          advertencias.push(
            `Localidad no evaluada mencionada en '${fieldName}' (${unknownLocs.join(', ')}): restaurado al fallback determinístico.`
          );
          camposRestaurados.push(fieldName);
          return fallback;
        }

        const riskConflict = detectRiskContradiction(generated, gtV2);
        if (riskConflict) {
          advertencias.push(`${riskConflict} Campo '${fieldName}' restaurado.`);
          nivelesAlterados++;
          camposRestaurados.push(fieldName);
          return fallback;
        }

        const creditViolation = detectProhibitedCreditOrAlertClaims(generated);
        if (creditViolation) {
          advertencias.push(`${creditViolation} Campo '${fieldName}' restaurado.`);
          camposRestaurados.push(fieldName);
          return fallback;
        }

        return generated;
      };

      // Validar evidencias declaradas por Gemini si están presentes
      if (evidencias && evidencias.length > 0) {
        const gtCorpus = normalizePlainText(
          JSON.stringify({
            kpis: gtV2.pagina2Ejecutivo.kpis,
            estaciones: gtV2.pagina3Clima.estacionesMapa,
            filas: gtV2.pagina4Impacto.filasTerritoriales,
            noticias: gtV2.pagina5Actualidad.noticias,
          })
        );
        for (const ev of evidencias) {
          const respNorm = normalizePlainText(ev.respaldo);
          if (respNorm.length >= 4 && !gtCorpus.includes(respNorm)) {
            advertencias.push(`Evidencia no verificada para '${ev.campo}': '${ev.respaldo}'.`);
          }
        }
      }

      // Validar filas territoriales (bloqueo estricto de recomendaciones no aprobadas y niveles de riesgo)
      const filasSaneadas = gtV2.pagina4Impacto.filasTerritoriales.map((gtRow) => {
        const cand = rawV2.pagina4Impacto?.filasTerritoriales?.find(
          (r) => r.localidadId === gtRow.localidadId && r.fenomeno === gtRow.fenomeno
        );
        if (cand && cand.nivelRiesgo !== gtRow.nivelRiesgo) {
          advertencias.push(
            `Alteración de nivelRiesgo en v2 '${gtRow.nombre}': '${cand.nivelRiesgo}' -> '${gtRow.nivelRiesgo}'.`
          );
          nivelesAlterados++;
        }
        if (gtRow.estadoAprobacionRecomendacion !== 'Aprobada' || !gtRow.recomendacionAprobada) {
          if (cand?.narrativaRecomendacion || cand?.recomendacionAprobada) {
            advertencias.push(
              `Intento de publicar recomendación no aprobada en '${gtRow.nombre}': bloqueado.`
            );
            camposRestaurados.push(`pagina4Impacto.filasTerritoriales.${gtRow.localidadId}`);
          }
          return { ...gtRow, narrativaRecomendacion: null, recomendacionAprobada: null };
        }
        return {
          ...gtRow,
          narrativaRecomendacion: cand?.narrativaRecomendacion
            ? validateNarrativeField(
                `pagina4Impacto.narrativa.${gtRow.localidadId}`,
                cand.narrativaRecomendacion,
                gtRow.narrativaRecomendacion || ''
              ) || null
            : gtRow.narrativaRecomendacion ?? null,
        };
      });

      // Validar noticias (preservar fuente, fecha, vigenciaFuente === null sin inventar vencimiento, y enlace)
      const noticiasSaneadas = gtV2.pagina5Actualidad.noticias.map((gtNot) => {
        const cand = rawV2.pagina5Actualidad?.noticias?.find((n) => n.id === gtNot.id);
        if (cand && gtNot.vigenciaFuente === null && cand.vigenciaFuente !== null) {
          advertencias.push(
            `Intento de inventar vencimiento en noticia '${gtNot.id}': restaurado a null.`
          );
          camposRestaurados.push(`pagina5Actualidad.noticias.${gtNot.id}.vigenciaFuente`);
        }
        return {
          ...gtNot,
          resumen: cand?.resumen
            ? validateNarrativeField(`pagina5Actualidad.noticias.${gtNot.id}.resumen`, cand.resumen, gtNot.resumen)
            : gtNot.resumen,
          relevanciaAgro: cand?.relevanciaAgro
            ? validateNarrativeField(
                `pagina5Actualidad.noticias.${gtNot.id}.relevanciaAgro`,
                cand.relevanciaAgro,
                gtNot.relevanciaAgro
              )
            : gtNot.relevanciaAgro,
        };
      });

      saneadoV2 = {
        ...gtV2,
        metadatos: gtV2.metadatos, // [D]
        pagina1Portada: {
          ...gtV2.pagina1Portada,
          titular: gtV2.pagina1Portada.titular,
          bajada: gtV2.pagina1Portada.bajada,
          ...(gtV2.pagina1Portada.hallazgosQuincena
            ? {
                hallazgosQuincena: gtV2.pagina1Portada.hallazgosQuincena.map((h, idx) => ({
                  ...h,
                  titulo: validateNarrativeField(
                    `pagina1Portada.hallazgosQuincena.${idx}.titulo`,
                    rawV2.pagina1Portada?.hallazgosQuincena?.[idx]?.titulo || '',
                    h.titulo
                  ),
                  resumenCorto: validateNarrativeField(
                    `pagina1Portada.hallazgosQuincena.${idx}.resumenCorto`,
                    rawV2.pagina1Portada?.hallazgosQuincena?.[idx]?.resumenCorto || '',
                    h.resumenCorto
                  ),
                })),
              }
            : {}),
          ejesTematicos: gtV2.pagina1Portada.ejesTematicos.map((eje, idx) => ({
            tema: eje.tema,
            resumenCorto: validateNarrativeField(
              `pagina1Portada.ejesTematicos.${idx}`,
              rawV2.pagina1Portada?.ejesTematicos?.[idx]?.resumenCorto || '',
              eje.resumenCorto
            ),
          })),
          noticiaDestacada: gtV2.pagina1Portada.noticiaDestacada,
        },
        pagina2Ejecutivo: {
          ...gtV2.pagina2Ejecutivo,
          ...(gtV2.pagina2Ejecutivo.tituloMensajeClave || rawV2.pagina2Ejecutivo?.tituloMensajeClave
            ? {
                tituloMensajeClave: validateNarrativeField(
                  'pagina2Ejecutivo.tituloMensajeClave',
                  rawV2.pagina2Ejecutivo?.tituloMensajeClave || '',
                  gtV2.pagina2Ejecutivo.tituloMensajeClave || ''
                ),
              }
            : {}),
          sintesisPanorama: validateNarrativeField(
            'pagina2Ejecutivo.sintesisPanorama',
            rawV2.pagina2Ejecutivo?.sintesisPanorama || '',
            gtV2.pagina2Ejecutivo.sintesisPanorama
          ),
          directrizAgencias: validateNarrativeField(
            'pagina2Ejecutivo.directrizAgencias',
            rawV2.pagina2Ejecutivo?.directrizAgencias || '',
            gtV2.pagina2Ejecutivo.directrizAgencias
          ),
          ...(gtV2.pagina2Ejecutivo.indicadoresClimaClave
            ? { indicadoresClimaClave: gtV2.pagina2Ejecutivo.indicadoresClimaClave } // [D]
            : {}),
          ...(gtV2.pagina2Ejecutivo.perspectivasMacrozona
            ? {
                perspectivasMacrozona: gtV2.pagina2Ejecutivo.perspectivasMacrozona.map((gtPm) => {
                  const candPm = rawV2.pagina2Ejecutivo?.perspectivasMacrozona?.find(
                    (x) => x.macrozonaId === gtPm.macrozonaId
                  );
                  // Verificar que no afirme daños consumados ni pérdidas confirmadas
                  const forbidDamages = /(perdida confirmada|dano consumado|destruccion de cultivos|muerte de ganado)/i;
                  const cleanMacroText = (field: string, candText: string | undefined, fallback: string) => {
                    const validated = validateNarrativeField(field, candText || '', fallback);
                    if (forbidDamages.test(normalizePlainText(validated))) {
                      advertencias.push(`Afirmación de daño consumado sin respaldo en '${field}': restaurado [D].`);
                      camposRestaurados.push(field);
                      return fallback;
                    }
                    return validated;
                  };
                  return {
                    ...gtPm, // [D] bloquea condicionObservada, indicadoresRespaldo, localidadesSeguimiento, limitacionesInformacion y estadisticasCobertura
                    perspectivaPeriodo: cleanMacroText(
                      `pagina2Ejecutivo.macrozona.${gtPm.macrozonaId}.perspectivaPeriodo`,
                      candPm?.perspectivaPeriodo,
                      gtPm.perspectivaPeriodo
                    ),
                    ...(gtPm.resumenLluvias
                      ? {
                          resumenLluvias: cleanMacroText(
                            `pagina2Ejecutivo.macrozona.${gtPm.macrozonaId}.resumenLluvias`,
                            candPm?.resumenLluvias,
                            gtPm.resumenLluvias
                          ),
                        }
                      : {}),
                    ...(gtPm.resumenSequias
                      ? {
                          resumenSequias: cleanMacroText(
                            `pagina2Ejecutivo.macrozona.${gtPm.macrozonaId}.resumenSequias`,
                            candPm?.resumenSequias,
                            gtPm.resumenSequias
                          ),
                        }
                      : {}),
                    ...(gtPm.resumenHeladas
                      ? {
                          resumenHeladas: cleanMacroText(
                            `pagina2Ejecutivo.macrozona.${gtPm.macrozonaId}.resumenHeladas`,
                            candPm?.resumenHeladas,
                            gtPm.resumenHeladas
                          ),
                        }
                      : {}),
                  };
                }),
              }
            : {}),
          ...(gtV2.pagina2Ejecutivo.tresClaves || rawV2.pagina2Ejecutivo?.tresClaves
            ? {
                tresClaves: {
                  clima: validateNarrativeField(
                    'pagina2Ejecutivo.tresClaves.clima',
                    rawV2.pagina2Ejecutivo?.tresClaves?.clima || '',
                    gtV2.pagina2Ejecutivo.tresClaves?.clima || ''
                  ),
                  impactoAgropecuario: validateNarrativeField(
                    'pagina2Ejecutivo.tresClaves.impactoAgropecuario',
                    rawV2.pagina2Ejecutivo?.tresClaves?.impactoAgropecuario || '',
                    gtV2.pagina2Ejecutivo.tresClaves?.impactoAgropecuario || ''
                  ),
                  oportunidadPrevencion: validateNarrativeField(
                    'pagina2Ejecutivo.tresClaves.oportunidadPrevencion',
                    rawV2.pagina2Ejecutivo?.tresClaves?.oportunidadPrevencion || '',
                    gtV2.pagina2Ejecutivo.tresClaves?.oportunidadPrevencion || ''
                  ),
                },
              }
            : {}),
          ...(Array.isArray(rawV2.pagina2Ejecutivo?.accionesAdn) && rawV2.pagina2Ejecutivo.accionesAdn.length > 0
            ? {
                accionesAdn: rawV2.pagina2Ejecutivo.accionesAdn.slice(0, 3).map((a, idx) => {
                  const gtAcc = gtV2.pagina2Ejecutivo.accionesAdn?.[idx];
                  const gtAccionAprobada = Boolean(gtAcc?.esAprobadaInstitucional);
                  return {
                    categoria: a.categoria,
                    titulo: validateNarrativeField(
                      `pagina2Ejecutivo.accionesAdn.${idx}.titulo`,
                      a.titulo || '',
                      gtAcc?.titulo || a.titulo || ''
                    ),
                    detalle: validateNarrativeField(
                      `pagina2Ejecutivo.accionesAdn.${idx}.detalle`,
                      a.detalle || '',
                      gtAcc?.detalle || a.detalle || ''
                    ),
                    ...(gtAcc?.justificacionTerritorial ? { justificacionTerritorial: gtAcc.justificacionTerritorial } : {}),
                    ...(gtAcc?.fenomenosRelacionados ? { fenomenosRelacionados: gtAcc.fenomenosRelacionados } : {}),
                    ...(gtAcc?.indicadorRespaldo ? { indicadorRespaldo: gtAcc.indicadorRespaldo } : {}),
                    esAprobadaInstitucional: gtAccionAprobada && Boolean(a.esAprobadaInstitucional),
                  };
                }),
              }
            : gtV2.pagina2Ejecutivo.accionesAdn
              ? { accionesAdn: gtV2.pagina2Ejecutivo.accionesAdn }
              : {}),
          ...(gtV2.pagina2Ejecutivo.enSintesis || rawV2.pagina2Ejecutivo?.enSintesis
            ? {
                enSintesis: validateNarrativeField(
                  'pagina2Ejecutivo.enSintesis',
                  rawV2.pagina2Ejecutivo?.enSintesis || '',
                  gtV2.pagina2Ejecutivo.enSintesis || ''
                ),
              }
            : {}),
          kpis: gtV2.pagina2Ejecutivo.kpis, // [D]
          resumenMacroRegiones: gtV2.pagina2Ejecutivo.resumenMacroRegiones.map((m) => {
            const cand = rawV2.pagina2Ejecutivo?.resumenMacroRegiones?.find(
              (r) => r.macroRegion === m.macroRegion
            );
            return {
              ...m,
              sintesis: validateNarrativeField(
                `pagina2Ejecutivo.macro.${m.macroRegion}.sintesis`,
                cand?.sintesis || '',
                m.sintesis
              ),
              accionADN: validateNarrativeField(
                `pagina2Ejecutivo.macro.${m.macroRegion}.accionADN`,
                cand?.accionADN || '',
                m.accionADN
              ),
            };
          }),
        },
        pagina3Clima: {
          ...gtV2.pagina3Clima,
          notaMetodologica: gtV2.pagina3Clima.notaMetodologica, // [D]
          estacionesMapa: gtV2.pagina3Clima.estacionesMapa, // [D]
          bloqueEnfen: gtV2.pagina3Clima.bloqueEnfen, // [D]
          resumenCondiciones: {
            temperaturas: validateNarrativeField(
              'pagina3Clima.resumenCondiciones.temperaturas',
              rawV2.pagina3Clima?.resumenCondiciones?.temperaturas || '',
              gtV2.pagina3Clima.resumenCondiciones?.temperaturas || ''
            ),
            precipitacion: validateNarrativeField(
              'pagina3Clima.resumenCondiciones.precipitacion',
              rawV2.pagina3Clima?.resumenCondiciones?.precipitacion || '',
              gtV2.pagina3Clima.resumenCondiciones?.precipitacion || ''
            ),
            vientos: validateNarrativeField(
              'pagina3Clima.resumenCondiciones.vientos',
              rawV2.pagina3Clima?.resumenCondiciones?.vientos || '',
              gtV2.pagina3Clima.resumenCondiciones?.vientos || ''
            ),
            ...(gtV2.pagina3Clima.resumenCondiciones?.coberturaLluvias
              ? { coberturaLluvias: gtV2.pagina3Clima.resumenCondiciones.coberturaLluvias }
              : {}),
          },
          ...(gtV2.pagina3Clima.interpretacionLluvias
            ? {
                interpretacionLluvias: validateNarrativeField(
                  'pagina3Clima.interpretacionLluvias',
                  rawV2.pagina3Clima?.interpretacionLluvias || '',
                  gtV2.pagina3Clima.interpretacionLluvias
                ),
              }
            : {}),
          ...(gtV2.pagina3Clima.interpretacionTemperaturas
            ? {
                interpretacionTemperaturas: validateNarrativeField(
                  'pagina3Clima.interpretacionTemperaturas',
                  rawV2.pagina3Clima?.interpretacionTemperaturas || '',
                  gtV2.pagina3Clima.interpretacionTemperaturas
                ),
              }
            : {}),
          ...(gtV2.pagina3Clima.implicanciasRurales
            ? {
                implicanciasRurales: {
                  agua: validateNarrativeField(
                    'pagina3Clima.implicanciasRurales.agua',
                    rawV2.pagina3Clima?.implicanciasRurales?.agua || '',
                    gtV2.pagina3Clima.implicanciasRurales.agua
                  ),
                  cultivos: validateNarrativeField(
                    'pagina3Clima.implicanciasRurales.cultivos',
                    rawV2.pagina3Clima?.implicanciasRurales?.cultivos || '',
                    gtV2.pagina3Clima.implicanciasRurales.cultivos
                  ),
                  ganaderia: validateNarrativeField(
                    'pagina3Clima.implicanciasRurales.ganaderia',
                    rawV2.pagina3Clima?.implicanciasRurales?.ganaderia || '',
                    gtV2.pagina3Clima.implicanciasRurales.ganaderia
                  ),
                },
              }
            : {}),
          ...(rawV2.pagina3Clima?.explicacionEvolucion
            ? {
                explicacionEvolucion: validateNarrativeField(
                  'pagina3Clima.explicacionEvolucion',
                  rawV2.pagina3Clima.explicacionEvolucion,
                  gtV2.pagina3Clima.explicacionEvolucion || ''
                ),
              }
            : {}),
        },
        pagina4Impacto: {
          ...gtV2.pagina4Impacto,
          filasTerritoriales: filasSaneadas,
        },
        pagina5Actualidad: {
          ...gtV2.pagina5Actualidad,
          noticias: noticiasSaneadas,
        },
      };
    }

    const totalLocalidades = gtV2.metadatos.cobertura.totalEvaluadas || saneadoRadar.length;
    const fallas = nivelesAlterados + camposRestaurados.length;
    const scoreIntegridad = Math.max(
      0.4,
      Number((Math.max(0, 20 - fallas) / 20).toFixed(2))
    );

    const contenidoSaneado: ContenidoBoletin = {
      ...groundTruth.contenidoBaseCompleto,
      titulo: saneadoV2.pagina1Portada.titular,
      bajada: saneadoV2.pagina1Portada.bajada,
      radarTerritorial: saneadoRadar,
      resumenEjecutivo: {
        ...groundTruth.contenidoBaseCompleto.resumenEjecutivo,
        panorama: saneadoV2.pagina2Ejecutivo.sintesisPanorama,
        mensajeNegocio: saneadoV2.pagina2Ejecutivo.directrizAgencias,
      },
      v2: saneadoV2,
    };

    return {
      esValido: nivelesAlterados === 0 && camposRestaurados.length === 0,
      scoreIntegridad,
      nivelesRiesgoAlteradosDetectados: nivelesAlterados,
      localidadesPreservadas: totalLocalidades,
      hallazgosValidados: saneadoV2.pagina2Ejecutivo.hallazgosClave.length,
      noticiasValidadas: saneadoV2.pagina5Actualidad.noticias.length,
      agendaValidada: saneadoV2.pagina5Actualidad.agendaSeguimiento.length,
      camposRestaurados,
      advertencias,
      contenidoSaneado,
    };
  }

  /**
   * Valida una evaluación individual generada por Gemini sobre una publicación
   * (incluyendo artículos de AGROPERÚ Informa).
   */
  static validatePublicationEvaluation(
    evaluation: PublicationAIEvaluation,
    publication: NormalizedPublicationRecord
  ): PublicationValidationReport {
    const advertencias: string[] = [];
    const meta = (publication.rawMetadata || {}) as Record<string, unknown>;
    const esEditorial = Boolean(meta['esFuenteEditorialEspecializada']);

    const originalResumen = evaluation.resumenContextualizado || publication.resumenFuente;
    let resumen = originalResumen;

    // 1. No presentar artículos editoriales como alertas oficiales
    if (
      esEditorial &&
      /(alerta\s+oficial|comunicado\s+oficial\s+de\s+(senamhi|enfen|indeci)|alerta\s+(roja|naranja))/i.test(
        originalResumen
      )
    ) {
      advertencias.push(
        'Artículo editorial presentado como alerta oficial; resumen restaurado al extracto original.'
      );
      resumen = publication.resumenFuente;
    }

    // 2. No extrapolar una experiencia individual como afectación general
    if (
      (evaluation.categoriaTematica === 'Experiencias de productores' ||
        meta['categoriaTematica'] === 'Experiencias de productores') &&
      /(afectaci[oó]n\s+general|todo\s+el\s+pa[ií]s|toda\s+la\s+cartera|todos\s+los\s+productores)/i.test(
        originalResumen
      )
    ) {
      advertencias.push(
        'Extrapolación indebida de experiencia individual a afectación general; resumen restaurado.'
      );
      resumen = publication.resumenFuente;
    }

    // 3. Verificar trazabilidad documental intacta
    const trazabilidad = {
      institucion: publication.institucionNombre,
      fechaPublicacion: publication.fechaPublicacion,
      titulo: publication.titulo,
      enlaceOriginal: publication.enlaceOriginal,
      ...(typeof meta['numeroEdicion'] === 'string' ? { numeroEdicion: meta['numeroEdicion'] } : {}),
      ...(typeof meta['paginaInicio'] === 'number' ? { paginaInicio: meta['paginaInicio'] } : {}),
      ...(typeof meta['paginaFin'] === 'number' ? { paginaFin: meta['paginaFin'] } : {}),
    };

    if (
      evaluation.trazabilidadDocumento.enlaceOriginal !== publication.enlaceOriginal ||
      evaluation.trazabilidadDocumento.fechaPublicacion !== publication.fechaPublicacion
    ) {
      advertencias.push('Alteración en enlace o fecha de publicación; trazabilidad restaurada.');
    }

    return {
      esValido: advertencias.length === 0,
      advertencias,
      evaluacionSaneada: {
        ...evaluation,
        resumenContextualizado: resumen,
        trazabilidadDocumento: trazabilidad,
        evidenciaDiferenciacion: esEditorial
          ? 'noticia_editorial'
          : evaluation.evidenciaDiferenciacion || 'comunicado_oficial',
      },
    };
  }
}
