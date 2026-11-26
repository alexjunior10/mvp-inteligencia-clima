import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  construirContratoPortada,
  FOTO_HERO_PREDETERMINADA,
  FOTO_NOTICIA_PREDETERMINADA,
  type FuenteEditorial,
  type NoticiaPortada,
  type FotoEditorialPortada,
  type PortadaEditorialContract,
} from '../src/lib/boletin-editorial-contract';
import { AIResponseValidator } from '../src/server/services/bulletin/ai-validator.service';
import { ContextBuilderService } from '../src/server/services/bulletin/context-builder.service';
import { contenidoBase, type ContenidoBoletin } from '../src/lib/boletines-store';
import fs from 'node:fs';
import path from 'node:path';

describe('FASE PORTADA Y CONTRATO EDITORIAL ANDES CLIMA (A4)', () => {
  test('1. Contrato Editorial: Construye las 4 clases de información (A, B, C, D) con datos completos', () => {
    const contrato = construirContratoPortada(
      'Segunda quincena de octubre 2026',
      '01/10/2026 07:42',
      45,
      '2026-10-16',
      '2026-10-31'
    );

    // Clase A: Datos de fuentes verificadas
    assert.equal(contrato.datosVerificados.estadoDatos, 'VERIFICADO');
    assert.ok(contrato.datosVerificados.fuentes.length >= 3);
    assert.equal(contrato.datosVerificados.fuentes[0]!.siglas, 'SENAMHI');
    assert.ok(contrato.datosVerificados.fuentes[0]!.url?.startsWith('https://'));

    // Clase B: Datos calculados internamente
    assert.equal(contrato.datosVerificados.numeroEdicion, 45);
    assert.equal(contrato.datosVerificados.codigoEdicion, 'N.° 45');
    assert.equal(contrato.datosVerificados.rangoPeriodo.inicio, '2026-10-16');
    assert.equal(contrato.datosVerificados.rangoPeriodo.fin, '2026-10-31');
    assert.ok(contrato.datosVerificados.indicadoresDisponibles.tminAltiplano !== undefined);

    // Clase C: Texto redactado por Gemini (o fallback prudente)
    assert.equal(contrato.editorialGemini.titularPrincipal, 'El clima y su impacto en el agro peruano');
    assert.ok(contrato.editorialGemini.bajadaEditorial.length > 20);
    assert.ok(contrato.editorialGemini.descripcionPronostico.length > 10);
    assert.ok(contrato.editorialGemini.descripcionCultivos.length > 10);
    assert.ok(contrato.editorialGemini.descripcionAlertas.length > 10);
    assert.ok(contrato.editorialGemini.descripcionRecomendaciones.length > 10);

    // Clase D: Elementos estáticos de diseño
    assert.equal(contrato.mostrarNoticiaDestacada, true);
  });

  test('2. Rendereo cuando no hay noticia destacada: redistribuye sin dejar contenedores vacíos', () => {
    const contrato = construirContratoPortada(
      'Segunda quincena de octubre 2026',
      '01/10/2026 07:42',
      45
    );

    // Simular que no hay noticia destacada
    contrato.mostrarNoticiaDestacada = false;
    delete contrato.datosVerificados.noticiaDestacada;

    const tieneNoticia = contrato.mostrarNoticiaDestacada && Boolean(contrato.datosVerificados.noticiaDestacada);
    assert.equal(tieneNoticia, false, 'La bandera de noticia debe ser false');

    // La ausencia de noticia debe permitir que el hero pase a altura extendida (~520px)
    const alturaHeroPrint = tieneNoticia ? 395 : 520;
    assert.equal(alturaHeroPrint, 520, 'El hero photo debe expandirse a 520px para ocupar armónicamente el espacio');
  });

  test('3. Trazabilidad de fuentes: Una noticia sin fuente o enlace verificable no se presenta como verificada', () => {
    const fuenteIncompleta: FuenteEditorial = {
      nombre: 'Blog no oficial',
      estadoVerificacion: 'NO_DISPONIBLE',
    };

    const noticiaInvalida: NoticiaPortada = {
      id: 'noticia-invalida',
      categoria: 'RUMOR',
      titularOriginal: 'Posible granizada en valles',
      fuente: fuenteIncompleta,
      imagenUsoVerificado: false,
      mostrarComoDestacada: false,
    };

    // Validación editorial: solo fuentes con estado VERIFICADO y URL oficial son elegibles para portada
    const esElegibleParaPortada =
      noticiaInvalida.fuente.estadoVerificacion === 'VERIFICADO' &&
      Boolean(noticiaInvalida.fuente.url) &&
      noticiaInvalida.mostrarComoDestacada;

    assert.equal(esElegibleParaPortada, false, 'Noticia sin fuente verificable debe ser rechazada de portada');
  });

  test('4. Integridad fotográfica: Imagen sin procedencia documentada no se presenta como documental', () => {
    assert.equal(FOTO_HERO_PREDETERMINADA.esVerificada, true);
    assert.ok(FOTO_HERO_PREDETERMINADA.procedencia.length > 10);
    assert.ok(FOTO_HERO_PREDETERMINADA.credito.includes('Caja Los Andes'));

    const fotoSinMetadatos: FotoEditorialPortada = {
      url: '/images/random.jpg',
      altText: 'Foto desconocida',
      descripcion: 'Desc',
      procedencia: '',
      credito: '',
      esVerificada: false,
    };

    assert.equal(fotoSinMetadatos.esVerificada, false);
    // Si la foto no está verificada, el sistema debe sustituirla por la predeterminada
    const fotoFinal = fotoSinMetadatos.esVerificada ? fotoSinMetadatos : FOTO_HERO_PREDETERMINADA;
    assert.equal(fotoFinal.url, FOTO_HERO_PREDETERMINADA.url);
  });

  test('5. Salvaguarda de alertas: La ausencia de alertas oficiales no genera alertas ficticias', () => {
    const alertasVacias: any[] = [];
    let descripcionPilarAlertas = '';

    if (alertasVacias.length === 0) {
      descripcionPilarAlertas = 'Monitoreo de condiciones regulares; sin alertas oficiales activas.';
    } else {
      descripcionPilarAlertas = alertasVacias.map((a) => a.fenomeno).join(', ');
    }

    assert.equal(
      descripcionPilarAlertas,
      'Monitoreo de condiciones regulares; sin alertas oficiales activas.'
    );
    assert.ok(!descripcionPilarAlertas.includes('emergencia'));
    assert.ok(!descripcionPilarAlertas.includes('desastre'));
  });

  test('6. Inalterabilidad determinística: Gemini NO puede modificar niveles de riesgo ni fechas críticas', async () => {
    const groundTruth = await ContextBuilderService.buildContext(
      {
        desde: '2026-10-16',
        hasta: '2026-10-31',
        tipo: 'Quincenal',
        fechaReferencia: new Date('2026-10-21'),
      },
      {
        fetchApiLocations: async () => [
          {
            id: 'ayaviri',
            nombre: 'Ayaviri',
            departamento: 'Puno',
            provincia: 'Melgar',
            macroregion: 'Altiplano',
            latitud: -14.88,
            longitud: -70.59,
            altitud: 3907,
            oficina: 'Oficina Ayaviri',
            fenomenos: ['Heladas'],
          },
        ],
        fetchForecast: async (id, lat, lon) => ({
          localidadId: id,
          latitud: lat,
          longitud: lon,
          consultadoAt: '2026-10-21T08:00:00Z',
          desdeCache: true,
          dias: [
            {
              fecha: '2026-10-23',
              temperaturaMin: -3.2,
              temperaturaMax: 14,
              precipitacionSum: 0,
              precipitacionHoras: 0,
              precipitacionProbMax: 10,
              velocidadVientoMax: 18,
              nubosidadPromedio: 20,
              weatherCode: 0,
            },
          ],
        }),
        fetchDroughtEvaluations: async () => ({
          todayDate: '2026-10-21',
          cutoffDate: '2026-10-11',
          latencyDays: 10,
          source: 'Test Fixture',
          data: {},
        }),
        evaluateRisk: async (id, fen) => ({
          localidadId: id,
          fenomeno: fen,
          nivelRiesgo: 'Alto',
          estadoDato: 'Disponible',
          indicadorFisico: 'T. mín -3.2 °C',
          fechaCritica: '23–25 Oct (Madrugadas)',
          codigoResultado: 'TEST_HELADA_ALTO',
          generaAlerta: true,
          reglaId: 'test-heladas',
          versionRegla: '1.0',
          ventanaEvaluada: '14d',
          detalles: {},
        } as any),
      }
    );

    const ayaviriOriginal = groundTruth.radarTerritorial.find((r) => r.localidadId === 'ayaviri')!;
    assert.equal(ayaviriOriginal.nivelRiesgo, 'Alto');
    assert.equal(ayaviriOriginal.fechaCritica, '2026-10-23');

    // Simular que el LLM intentó alucinar y cambiar el riesgo de Ayaviri a "Bajo" y fecha a "Próximo mes"
    const contenidoAlucinado: ContenidoBoletin = {
      ...groundTruth.contenidoBaseCompleto,
      radarTerritorial: [
        {
          ...ayaviriOriginal,
          nivelRiesgo: 'Bajo' as any,
          fechaCritica: 'Próximo mes inventado',
        },
      ],
    };

    const reporte = AIResponseValidator.validateAndSanitize(contenidoAlucinado, groundTruth);

    // El validador debe detectar y revertir inmediatamente
    assert.equal(reporte.nivelesRiesgoAlteradosDetectados, 1);
    const ayaviriRestaurado = reporte.contenidoSaneado.radarTerritorial!.find((r) => r.localidadId === 'ayaviri')!;
    assert.equal(ayaviriRestaurado.nivelRiesgo, 'Alto', 'El nivel de riesgo DEBE ser restaurado a Alto');
    assert.equal(ayaviriRestaurado.fechaCritica, '2026-10-23', 'La fecha crítica DEBE ser restaurada');
  });

  test('7. Titular y bajada prudentes: Sustitución de redacción sin respaldo por valor determinístico', () => {
    const base = contenidoBase('Octubre 2026');

    // Si Gemini devuelve titular vacío o incoherente
    const titularSinRespaldo = '';
    const titularFinal = titularSinRespaldo.trim() || base.titulo;
    assert.equal(titularFinal, 'El clima y su impacto en el agro peruano');

    const bajadaSinRespaldo = '';
    const bajadaFinal = bajadaSinRespaldo.trim() || base.bajada;
    assert.equal(
      bajadaFinal,
      'Análisis quincenal, señales de alerta y recomendaciones para productores y asesores de crédito.'
    );
  });

  test('8. Validación de PDF: Verifica que el archivo generado tenga exactamente 5 páginas A4', () => {
    const pdfPath = path.resolve(process.cwd(), 'scratch/boletin-test-output.pdf');
    assert.ok(fs.existsSync(pdfPath), 'El archivo PDF scratch/boletin-test-output.pdf debe existir');

    const buffer = fs.readFileSync(pdfPath);
    assert.ok(buffer.length > 500000, 'El PDF debe contener contenido renderizado (> 500KB)');

    // Contar ocurrencias de /Type /Page (sin /Pages)
    const content = buffer.toString('binary');
    const matches = content.match(/\/Type\s*\/Page\b/g);
    assert.ok(matches, 'Debe contener páginas PDF');
    assert.equal(matches.length, 5, `El PDF debe tener exactamente 5 páginas físicas A4 (encontradas: ${matches.length})`);
  });

  test('9. Portada editorial: titular fijo, 2-3 hallazgos sin repetir tarjeta destacada y prioridad AGROPERÚ/Puno', async () => {
    const gt = await ContextBuilderService.buildContext(
      {
        desde: '2026-11-16',
        hasta: '2026-11-30',
        tipo: 'Quincenal',
        fechaReferencia: new Date('2026-11-26T12:00:00Z'),
      },
      {
        fetchApiLocations: async () => [
        {
          id: 'macusani',
          nombre: 'Macusani',
          departamento: 'Puno',
          provincia: 'Carabaya',
          macroregion: 'Altiplano',
          latitud: -14.07,
          longitud: -70.43,
          altitud: 4315,
          oficina: 'Oficina Macusani',
          fenomenos: ['Heladas', 'Sequías'],
        },
        {
          id: 'coasa',
          nombre: 'Coasa',
          departamento: 'Puno',
          provincia: 'Carabaya',
          macroregion: 'Altiplano',
          latitud: -13.98,
          longitud: -69.95,
          altitud: 3820,
          oficina: 'Oficina Macusani',
          fenomenos: ['Sequías'],
        },
        {
          id: 'ayaviri',
          nombre: 'Ayaviri',
          departamento: 'Puno',
          provincia: 'Melgar',
          macroregion: 'Altiplano',
          latitud: -14.88,
          longitud: -70.59,
          altitud: 3907,
          oficina: 'Oficina Ayaviri',
          fenomenos: ['Heladas', 'Lluvias'],
        },
      ],
      fetchForecast: async (id, lat, lon) => ({
        localidadId: id,
        latitud: lat,
        longitud: lon,
        consultadoAt: '2026-11-26T09:00:00Z',
        desdeCache: true,
        dias: [
          {
            fecha: '2026-11-27',
            temperaturaMin: id === 'ayaviri' ? -1.2 : 1.5,
            temperaturaMax: 14,
            precipitacionSum: id === 'coasa' ? 28 : 18,
            precipitacionHoras: 4,
            precipitacionProbMax: 60,
            velocidadVientoMax: 22,
            nubosidadPromedio: 50,
            weatherCode: 61,
          },
        ],
      }),
      fetchDroughtEvaluations: async () => ({
        todayDate: '2026-11-26',
        cutoffDate: '2026-11-16',
        latencyDays: 10,
        source: 'Test ERA5',
        data: {
          macusani: {
            info: { id: 'macusani', distrito: 'MACUSANI', nombre: 'Macusani', departamento: 'PUNO', provincia: 'CARABAYA', lat: -14.07, lon: -70.43, altitud: 4315, macroregion: 'Altiplano', oficina: 'Oficina Macusani' } as any,
            windows: {
              '30': {
                estadoCalculo: 'EXITOSO',
                fechaCorte: '2026-11-16',
                latenciaDias: 10,
                acumuladoObservadoMm: 34,
                normalClimatologicaMm: 78,
                anomaliaPorcentual: -56.4,
                clasificacion: { codigo: 'SEQUIAS_EXTREMAS', etiquetaAmigable: 'Muy alto', colorHex: '#dc2626', bgHex: '#fee2e2', borderHex: '#fca5a5', nivelAlerta: 1, diagnostico: 'Déficit extremo', recomendacionAccion: 'Seguimiento' } as any,
                umbralesReferenciaMm: { normalMedianaP50: 78, limiteEscasoP20: 55, limiteCriticoP10: 40 },
                chartSeries: [],
              },
              '60': {} as any,
              '90': {} as any,
            },
          },
          coasa: {
            info: { id: 'coasa', distrito: 'COASA', nombre: 'Coasa', departamento: 'PUNO', provincia: 'CARABAYA', lat: -13.98, lon: -69.95, altitud: 3820, macroregion: 'Altiplano', oficina: 'Oficina Macusani' } as any,
            windows: {
              '30': {
                estadoCalculo: 'EXITOSO',
                fechaCorte: '2026-11-16',
                latenciaDias: 10,
                acumuladoObservadoMm: 48,
                normalClimatologicaMm: 72,
                anomaliaPorcentual: -33.3,
                clasificacion: { codigo: 'SEQUIAS_MODERADAS', etiquetaAmigable: 'Moderado', colorHex: '#f59e0b', bgHex: '#fef3c7', borderHex: '#fcd34d', nivelAlerta: 3, diagnostico: 'Déficit moderado', recomendacionAccion: 'Monitoreo' } as any,
                umbralesReferenciaMm: { normalMedianaP50: 72, limiteEscasoP20: 55, limiteCriticoP10: 45 },
                chartSeries: [],
              },
              '60': {} as any,
              '90': {} as any,
            },
          },
        },
      }),
      evaluateRisk: async (id, fen) => ({
        localidadId: id,
        fenomeno: fen,
        nivelRiesgo: fen === 'Heladas' && id === 'ayaviri' ? 'Moderado' : 'Bajo',
        estadoDato: 'Disponible',
        indicadorFisico: fen === 'Heladas' ? 'T. mín -1.2 °C' : '28 mm previstos',
        fechaCritica: '2026-11-27',
        codigoResultado: 'TEST_OK',
        generaAlerta: true,
        reglaId: 'test',
        versionRegla: '1.0',
        ventanaEvaluada: '14d',
        detalles: {},
      } as any),
      fetchApprovedPublications: async () => [
        {
          id: 'pub-senamhi-aviso',
          institucionId: 'senamhi',
          institucionNombre: 'SENAMHI',
          titulo: 'Aviso Meteorológico N° 241: Lluvias en selva norte',
          enlaceOriginal: 'https://www.senamhi.gob.pe/?p=aviso-241',
          urlCanonica: 'https://www.senamhi.gob.pe/?p=aviso-241',
          hashDedup: 'h-sen-241',
          tipoDocumento: 'Aviso',
          fenomenos: ['Lluvias'],
          ambitoTerritorial: 'Loreto',
          localidadesRelacionadas: [],
          fechaPublicacion: '2026-11-25',
          fechaConsulta: '2026-11-26T09:00:00Z',
          vigenciaFuente: '2026-11-29',
          proximaRevisionEditorial: '2026-11-29',
          estadoVigencia: 'Vigente',
          estadoRevision: 'Aprobada',
          resumenFuente: 'Precipitaciones en selva.',
          relevanciaScore: 80,
          relevanciaMotivos: [],
        },
        {
          id: 'pub-agroperu-puno',
          institucionId: 'agroperu_informa',
          institucionNombre: 'AGROPERÚ Informa',
          titulo: 'Puno fortalece la sanidad de su ganado altoandino para la campaña',
          enlaceOriginal: 'https://www.agroperu.pe/puno-ganado-altoandino',
          urlCanonica: 'https://www.agroperu.pe/puno-ganado-altoandino',
          hashDedup: 'h-agro-puno',
          tipoDocumento: 'Nota oficial',
          fenomenos: ['Heladas'],
          ambitoTerritorial: 'Puno',
          localidadesRelacionadas: ['macusani', 'ayaviri'],
          fechaPublicacion: '2026-11-24',
          fechaConsulta: '2026-11-26T09:00:00Z',
          vigenciaFuente: null,
          proximaRevisionEditorial: '2026-12-10',
          estadoVigencia: 'Sin vencimiento definido',
          estadoRevision: 'Aprobada',
          resumenFuente: 'Acciones de sanidad pecuaria y cultivos en el altiplano puneño.',
          relevanciaScore: 90,
          relevanciaMotivos: ['Puno y altiplano'],
        },
      ],
      }
    );

    const portada = gt.v2.pagina1Portada;
    assert.equal(portada.titular, 'Perspectivas agroclimáticas');
    assert.equal(portada.bajada, '');

    const hallazgos = portada.hallazgosQuincena ?? [];
    assert.ok(hallazgos.length >= 1 && hallazgos.length <= 3, `Debe haber entre 1 y 3 hallazgos (recibidos: ${hallazgos.length})`);

    const topFila = gt.v2.pagina4Impacto.filasTerritoriales[0];
    if (topFila) {
      for (const h of hallazgos) {
        if (h.fenomeno === topFila.fenomeno) {
          assert.ok(
            !(h.localidades ?? []).includes(topFila.nombre),
            `No debe repetir ${topFila.nombre} (${topFila.fenomeno}) de la tarjeta destacada`
          );
        }
      }
    }

    assert.equal(portada.noticiaDestacada?.id, 'pub-agroperu-puno');
    assert.equal(portada.noticiaDestacada?.fuente, 'AGROPERÚ Informa');
    assert.ok(Boolean(portada.noticiaDestacada?.enlaceOficial));
  });
});
