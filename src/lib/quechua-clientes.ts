import type { ContextoClimaPecuario, CrianzaPecuariaId } from "./pecuario-clientes";
import type { DatoCuriosoLocalidad } from "./datos-curiosos-localidad";

/**
 * Distritos del piloto donde predomina o tiene alta presencia el Quechua Collao
 * (Quechua Puneño en Puno Norte / cuenca del Coata + Quechua Cusco-Collao en Cusco).
 * Nota lingüística: se emplea "unu" (agua), "paqucha" (alpaca), "uña" (cría),
 * "qallutaka" (alicuya) y el alfabeto oficial MINEDU de 3 vocales (a, i, u).
 */
export const DISTRITOS_QUECHUAS_IDS = new Set<string>([
  // Puno Quechua (Puno Norte + Coata + Taraco + Juliaca + Puno capital bilingüe)
  "ayaviri-puno",
  "asillo-puno",
  "azangaro-puno",
  "macusani-puno",
  "coata-puno",
  "taraco-puno",
  "juliaca-puno",
  "puno-puno",
  // Cusco (misma variedad oficial Quechua Cusco-Collao)
  "anta-cusco",
  "urcos-cusco",
  "cusco-cusco",
  "sicuani-cusco",
  "espinar-cusco",
  "santo-tomas-cusco",
]);

export function esDistritoQuechua(distritoId: string): boolean {
  return DISTRITOS_QUECHUAS_IDS.has(distritoId);
}

export function getNombreCultivoQuechua(productoId: string, fallbackNombre: string): string {
  switch (productoId) {
    case "papa":
      return "Papa";
    case "quinua":
      return "Kinwa (Quinua)";
    case "habas":
      return "Hawas (Habas)";
    case "maiz":
      return "Sara (Maíz)";
    case "arveja":
      return "Alwirha (Arveja)";
    default:
      return fallbackNombre;
  }
}

export function getNombreCrianzaQuechua(crianzaId: CrianzaPecuariaId, fallbackNombre: string): string {
  switch (crianzaId) {
    case "vacas":
      return "Waka (Vacas)";
    case "queseria":
      return "Lichi · Kisu";
    case "becerros":
      return "Waka uña (Crías)";
    case "toros":
      return "Turu (Toros)";
    case "ovejas":
      return "Uwiha (Ovejas)";
    case "alpacas":
      return "Paqucha (Alpacas)";
    case "chanchos":
      return "Khuchi (Chanchos)";
    case "cuyes":
      return "Quwi (Cuyes)";
    case "aves":
      return "Wallpa (Gallinas)";
    default:
      return fallbackNombre;
  }
}

const DIAS_SEMANA_QUECHUA = [
  "Intichay (Dom)",
  "Killachay (Lun)",
  "Antichay (Mar)",
  "Quyllurchay (Mié)",
  "Illapachay (Jue)",
  "Ch'askachay (Vie)",
  "K'uychichay (Sáb)",
];

export function formatDiaCortoQuechua(isoDate: string, idx: number): string {
  if (idx === 0) return "Kunan (Hoy)";
  if (idx === 1) return "Paqarin (Mañana)";
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0));
    const dow = dt.getUTCDay();
    const dayNum = dt.getUTCDate();
    return `${DIAS_SEMANA_QUECHUA[dow] || ""} ${dayNum}`;
  } catch {
    return isoDate;
  }
}

export function getLluviaDiaQuechua(pptMm: number): {
  label: string;
  color: string;
  tipo: "fuerte" | "mod" | "lig" | "seco";
} {
  if (pptMm >= 15) {
    return {
      label: "Sinchi para ( Fuerte )",
      color: "text-red-700 bg-red-50 border-red-200",
      tipo: "fuerte",
    };
  }
  if (pptMm >= 5) {
    return {
      label: "Tumpa para ( Moderada )",
      color: "text-amber-800 bg-amber-50 border-amber-200",
      tipo: "mod",
    };
  }
  if (pptMm >= 1) {
    return {
      label: "Iphu para ( Llovizna )",
      color: "text-sky-800 bg-sky-50 border-sky-200",
      tipo: "lig",
    };
  }
  return {
    label: "Ch'aki / Ruphay ( Seco )",
    color: "text-emerald-800 bg-emerald-50 border-emerald-200",
    tipo: "seco",
  };
}

/** Datos curiosos ("¿Yacharqankichu...?") en quechua Collao para Puno Norte y Cusco */
const DATOS_CURIOSOS_QUECHUA: Record<string, DatoCuriosoLocalidad> = {
  "ayaviri-puno": {
    sabiasQue:
      "¿Yacharqankichu? Ayaviri llaqtaqa Piruw suyupi uywa uywaywan Paria kisu ruraywan ancha riqsisqam.",
    consejo: "Los Andes yanapasunki wakaykita, lichiykita ch'aki awinaykitapas waqaychaypi.",
  },
  "asillo-puno": {
    sabiasQue:
      "¿Yacharqankichu? Asillo llaqtaqa Azángaro mayu patapi misk'i lichiwan, kisuwan Brown Swiss wakawan ima riqsisqam.",
    consejo: "Waka uñakunatapas lichi purungukunatapas paqariy chirimanta amachay.",
  },
  "azangaro-puno": {
    sabiasQue:
      "¿Yacharqankichu? Azángaro llaqtaqa Puno suyupi lichi ch'awaywan uywa uywaywan hatun llaqtam.",
    consejo: "Ch'aki awinata wasi ukhupi waqaychayqa qasa killakunapi qullqi usuchiyta hark'an.",
  },
  "taraco-puno": {
    sabiasQue:
      "¿Yacharqankichu? Sapa Illapachay (jueves) p'unchaymi Taraco qhatupi tukuy altiplano llaqtakunamanta uywa rantikuqkuna tinkunku.",
    consejo: "Qhatumanta musuq uywata rantispaqa ñawpaq p'unchaykuna chirimanta allinta qataykuy.",
  },
  "macusani-puno": {
    sabiasQue:
      "¿Yacharqankichu? Macusani (Carabaya) llaqtaqa llamp'u paqucha millmanrayku tukuy pachapi Paqucha Uma Llaqta nisqam.",
    consejo: "Qasa paqariykunapaqqa ch'aki awinata waqaychay, paqucha uñakunatataq qatasqa kanchapi puñuchiy.",
  },
  "coata-puno": {
    sabiasQue:
      "¿Yacharqankichu? Coata llaqtaqa Titicaca qucha qayllapi lichi ch'awaywan kisu ruraywan kawsakuq llaqtam.",
    consejo: "Ama quchachasqa unupi wakaykita michiychu, qallutaka (alikuya) unquymanta hark'anapaq.",
  },
  "juliaca-puno": {
    sabiasQue:
      "¿Yacharqankichu? Juliaca llaqtaqa tukuy Puno chakrakunata qhatukunawan tinkuchiq hatun qhatu llaqtam.",
    consejo: "Manaraq ruruykita utaq uywaykita apachkaspa ñankunata qhawariy.",
  },
  "puno-puno": {
    sabiasQue:
      "¿Yacharqankichu? Titicaca quchaqa Puno patapi paqariy qasata llamp'uyachin, chakratapas uywatapas yanapaspa.",
    consejo: "Sapa simana pacha willakuyta qhawariy uywaykitapas chakraykitapas amachanapaq.",
  },
  "sicuani-cusco": {
    sabiasQue:
      "¿Yacharqankichu? Sicuani (Canchis) llaqtaqa papawan, sarawan, lichi wakawan paquchawan ima qullana llaqtam.",
    consejo: "Qasa willakuytapas para willakuytapas qhawariy chakraykita uñakunatapas waqaychanapaq.",
  },
  "espinar-cusco": {
    sabiasQue:
      "¿Yacharqankichu? Espinar llaqtaqa Qusqu suyupi paqucha, uwiha, waka uywaypi ancha kallpayuq llaqtam.",
    consejo: "Qasa tutakunapaq qatasqa kanchata ch'aki awinatapas wakichiy.",
  },
  "santo-tomas-cusco": {
    sabiasQue:
      "¿Yacharqankichu? Santo Tomás (Chumbivilcas) llaqtaqa pata hallp'api waka, uwiha, paqucha uywaywan riqsisqam.",
    consejo: "Chayraq paqariq uñakunata chiri wayramanta amachay, ayllu ñankunatapas qhawariy.",
  },
  "anta-cusco": {
    sabiasQue:
      "¿Yacharqankichu? Anta pampaqa Qusqu suyupi lichi ch'awaywan papa yapuywan hatun pampam.",
    consejo: "Alphalphataqa manaraq wakaman quchkaspa ch'akichiy (orear), wiksa punkiymanta hark'anapaq.",
  },
  "urcos-cusco": {
    sabiasQue:
      "¿Yacharqankichu? Urcos (Quispicanchi) qhichwaqa sarawan, papawan, quwiwan waka uywaywan ima sumaq ruruq llaqtam.",
    consejo: "Chakrayki muyuriqpipas quwi wasi qayllapipas yarqhakunata pichay.",
  },
  "cusco-cusco": {
    sabiasQue:
      "¿Yacharqankichu? San Sebastián Qusqu qhichwapiqa quwi uywaqkuna, lichi ruraqkuna, qhatuqkuna ima kuska llamk'anku.",
    consejo: "Para killakunapiqa qhatu wasiykipipas quwi wasiykipipas pampa ch'aranmanta amachay.",
  },
};

export function getDatoCuriosoQuechua(
  distritoId: string,
  fallback: DatoCuriosoLocalidad
): DatoCuriosoLocalidad {
  return DATOS_CURIOSOS_QUECHUA[distritoId] || fallback;
}

/**
 * Parafraseo agroclimático en quechua Collao para los cultivos de Puno y Cusco
 * (papa, quinua, habas, maíz, arveja) en trato directo al productor.
 */
export function getAfectacionCultivoQuechua(
  productoId: string,
  ctx: {
    lluviaFuerte: boolean;
    lluviaModerada: boolean;
    helada: boolean;
    frio: boolean;
  },
  mes: number
): {
  titulo: string;
  resumen: string;
  queMirar: string[];
  epoca: string;
} {
  if (productoId === "quinua") {
    const epoca =
      mes >= 11 || mes <= 2
        ? "Kay killakunapiqa kinwaqa wiñachkanmi, umantapas (panoja) hurquchkanñam."
        : "Pawqar waray (marzo) killamanta aymuray (mayo) killakamam kinwa rutuy pacha.";
    if (ctx.helada || ctx.lluviaFuerte) {
      return {
        titulo: "Chikchipas sinchi parapas kinwa umata waqllichinmanmi",
        resumen:
          "Kinwaqa tumpa chirita aguantanmi, ichaqa hatun chikchiqa tullunta p'akinman, sinchi parataq rurunta yanayachinman.",
        queMirar: [
          "Chakraykipi yarqhata (zanja) kichay para unu mana quchachakunanpaq.",
          "Kinwa rutuypaqqa qatasqa ch'aki chiqata wakichiy ch'akichinapaq.",
          "Paqaristin kinwa raphikunata qhawariy.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Kinwa wiñananpaq allin llamp'u pacham",
      resumen: "Manam sinchi qasapas nitaq sinchi parapas kanchu; kinwaqa allintam wiñachkan.",
      queMirar: [
        "Hamuq parakunapaq yarqhakunata pichasqata hap'iy.",
        "Kinwa umakunapi khurukuna mana kananpaq qhawariy.",
        "Rutuy killapaq ch'aki waqaychana wasita wakichiy.",
      ],
      epoca,
    };
  }

  if (productoId === "habas") {
    const epoca =
      mes >= 10 || mes <= 2
        ? "Kay pachapiqa hawasqa wiñachkanmi utaq t'ikachkanñam."
        : "Pawqar waray (marzo) killamanta inti raymi (junio) killakamam hawas pallay pacha.";
    if (ctx.lluviaFuerte || ctx.lluviaModerada) {
      return {
        titulo: "Sapa p'unchay paraqa hawas raphita yanayachin, saphintapas ismuchin",
        resumen:
          "Sinchi parawanqa raphipipas tullupipas yana t'ikrakuna rikhurin, t'ikatataq urmachin.",
        queMirar: [
          "Wachukunapi (surcos) unu purinanpaq pichay, ama saphinpi quchachakuchunchu.",
          "Uray raphikunapi yana t'ikrakuna utaq uspha unquy kasqanta qhawariy.",
          "Q'umir hawasta utaq ch'aki hawasta qhatuman apanapaq ñanta qhawariy.",
        ],
        epoca,
      };
    }
    if (ctx.helada) {
      return {
        titulo: "Sinchi qasapas chikchipas hawas t'ikatam ruphapunman",
        resumen:
          "Hawasqa tumpa chirita aguantanmi, ichaqa t'ikay pachapi sinchi qasaqa rurunta pisiyachin.",
        queMirar: [
          "Paqaristin hawas t'ikakunata qhawariy.",
          "Saphinman hallp'ata yapaykuy (aporque) chirimanta amachanapaq.",
          "Raphi kallpachaq wanuwan yanapaykuy.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Hawas chakrapaq allin pacham",
      resumen: "Llamp'u pacham hawas wiñananpaqpas t'ikananpaqpas.",
      queMirar: [
        "Wachukunata pichasqata hap'iy unu mana sayananpaq.",
        "Raphikunapi mana khuru kananpaq qhawariy.",
        "Pallay p'unchaykunata allinta yuyaychakuy.",
      ],
      epoca,
    };
  }

  if (productoId === "maiz") {
    const epoca =
      "Qhichwa suyupiqa saraqa qhapaq raymi (diciembre) killamanta hatun puquy (febrero) killakamam wiñan, aymuray (mayo) killamantataq kallchakun.";
    if (ctx.lluviaFuerte || ctx.lluviaModerada) {
      return {
        titulo: "Sinchi parawan wayrawanqa sara wiruta kumpanmanmi; khurumantapas amachay",
        resumen:
          "Llusk'a hallp'api sinchi wayrawanqa sara wiru urmanmanmi. Ch'aranmanta ruphayman t'ikrakuspanmi sunqu khuru (cogollero) rikhurin.",
        queMirar: [
          "Uray chakraykipi unu mana quchachakunanpaq yarqhata kichay.",
          "Sara muk'ukunapi (cogollo) khuru mikhusqa raphikunata qhawariy.",
          "Sara chuqllukunata ch'akichinapaq qatasqa wasita wakichiy.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Sara chakrapaq allin wiñay pacham",
      resumen: "Mana qhura kananpaq pichaspa, qarpanata qhawarispaqa saraqa sumaqmi wiñanqa.",
      queMirar: [
        "Sara saphiman allinta hallp'ata yapaykuy wayra mana kumpananpaq.",
        "Raphikunata khurumanta qhawariy.",
        "Kallchay killapaq waqaychana chiqata wakichiy.",
      ],
      epoca,
    };
  }

  if (productoId === "arveja") {
    const epoca =
      mes >= 10 || mes <= 2
        ? "Kay killakunapiqa alwirhaqa wiñachkanmi, t'ikachkanmi utaq q'umir ruruta churachkanñam."
        : "Pallay pachapim kachkan utaq qarpaywan uchuy tarpuypi.";
    if (ctx.helada) {
      return {
        titulo: "Alwirha t'ikachkaptinqa qasamantapas chikchimantapas amachay",
        resumen: "T'ikay pachapi qasa chayamuptinqa alwirha t'ikata urmachin, ruruntataq pisiyachin.",
        queMirar: [
          "Paqaristin t'ikakunata llullu raphikunatapas qhawariy.",
          "Raphi kallpachaq wanuwan yanapaykuy.",
          "Wachukunapi unu mana sayananpaq pichay.",
        ],
        epoca,
      };
    }
    if (ctx.lluviaFuerte || ctx.lluviaModerada) {
      return {
        titulo: "Sinchi unuqa alwirhata q'illuyachin, ruruntapas t'ikrachan",
        resumen:
          "Saphin achka p'unchay t'urupi qhipakuptinqa alwirha q'illuyanmi, sinchi parataq q'umir vainata manchachan.",
        queMirar: [
          "Wachukunapi para unu mana quchachakunanpaq yarqhata pichay.",
          "Hatun wiñaq alwirha kaptinqa k'aspikunawan (tutores) sayachiy.",
          "Q'umir alwirhata pallaspalla qhatuman apanapaq ñanta qhawariy.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Alwirha wiñananpaq allin pacham",
      resumen: "Mana sinchi para nitaq qasa kaptinqa alwirhaqa utqayllam sumaqta rurun.",
      queMirar: [
        "Uray raphikuna q'umirlla kananpaq qhawariy.",
        "Qarpay unuta wachukunatapas allinta kamachiy.",
        "Q'umirpi utaq ch'akipi rantikunaykipaq p'unchayta akllay.",
      ],
      epoca,
    };
  }

  // Default: PAPA
  const epoca =
    mes >= 9 && mes <= 11
      ? "Tarpuy killakunam: papaqa tarpusqañam kachkan, llullu raphikunataq lluqsimuchkan."
      : mes === 12 || mes <= 2
      ? "Kay killakunapiqa papaqa wiñachkanmi, hallp'a ukhupitaq rurun rakhuwachkan."
      : mes >= 3 && mes <= 6
      ? "Pawqar waray (marzo) killamanta inti raymi (junio) killakamam papa allay (cosecha) pacha."
      : "Ch'aki killakunapiqa qarpay unullawanmi papa chakraqa kachkan.";

  if (ctx.helada || ctx.frio) {
    return {
      titulo: "Paqariy qasamantapas chikchimantapas papa raphita amachay",
      resumen:
        "Pata hallp'akunapi qasapas chikchipas chayamuspaqa papa raphitam utqaylla ruphapun, hallp'a ukhupitaq papa mana wiñanñachu.",
      queMirar: [
        "Papa saphiman hallp'ata hatunta yapaykuy (aporque alto) chirimantapas unumantapas hark'anapaq.",
        "Chiri pampapichu icha q'uñi qhata patapichu chakrayki kachkan, chayta qhawariy.",
        "Chikchi utaq qasa qhipaman raphi kallpachaq wanuta wakichiy.",
      ],
      epoca,
    };
  }
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return {
      titulo: "Sinchi parawanqa 'rancha' unquymi rikhurin, papataq ismunman",
      resumen:
        "Sapa p'unchay paraptinqa papa raphim yanayaspa ch'akin ('rancha'), quchachasqa unutaq hallp'a ukhupi papata ismuchin.",
      queMirar: [
        "Chakraykipi yarqhakunata (zanjas) kichay para unu lluqsinanpaq, ama t'uru kananpaq.",
        "Raphikunapi yana t'ikrata rikuspaqa rancha hampiwan utqaylla amachay.",
        "Papa kustalkunataqa ch'aki k'ullu patapi waqaychay, ama ch'aran pampapichu.",
      ],
      epoca,
    };
  }
  return {
    titulo: "Papa wiñananpaq allin llamp'u pacham",
    resumen: "Manam sinchi parapas nitaq sinchi qasapas kanchu; papa yuraqa sumaqllatam wiñachkan.",
    queMirar: [
      "Papa raphikuna q'umirlla, mana yana t'ikrayuq kananpaq qhawariy.",
      "Hamuq parakunapaq yarqhakunata pichasqata hap'iy.",
      "Papa allay killapaq ch'aki waqaychana wasita wakichiy.",
    ],
    epoca,
  };
}

/**
 * Parafraseo pecuario completo en quechua Collao (Puno Norte y Cusco).
 */
export function getCrianzaTextosQuechua(
  crianzaId: CrianzaPecuariaId,
  ctx: ContextoClimaPecuario
): {
  resumenClima: { titulo: string; resumen: string; queMirar: string[] };
  pastos: { titulo: string; puntos: string[] };
  salud: { titulo: string; puntos: string[] };
  cobertizo: { titulo: string; puntos: string[] };
} {
  const hayLluvia = ctx.lluviaFuerte || ctx.lluviaModerada;
  const hayFrio = ctx.helada || ctx.frio;

  switch (crianzaId) {
    case "queseria":
      return {
        resumenClima: hayLluvia
          ? {
              titulo: "Lichi ch'awayta ch'uya hap'iy, kisu apana ñantataq qhawariy",
              resumen:
                "Parawanqa ñankuna t'uruyapunmi, kanchapi t'urutaq lichitapas kisutapas qhillichanman.",
              queMirar: [
                "Manaraq ch'awachkaspa waka ñuñutapas purungukunatapas allinta maqlliy.",
                "Ñan wisq'akuptin kisu ruranapaq kachitapas moldetapas wakichiy.",
                "Tutamantapacha lichita utaq kisuta apachiyta yuyaychakuy.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Paqariy chiripiqa lichi ch'awaytapas kisu wasitapas amachay",
              resumen:
                "Sinchi qasa paqariykunapiqa awina pisiptin lichi pisiyanmi; kisu tikachana wasipas q'uñillam kanan.",
              queMirar: [
                "Wakakunapaq ch'aki awinata, tutamantataq ch'uya llamp'u unuta quy.",
                "Kisu rurana wasiman chiri wayra mana haykunanpaq wisq'ay.",
                "Kisukunata ch'uya k'ullu patapi wayrayuq chiqapi waqaychay.",
              ],
            }
          : {
              titulo: "Lichi ch'awanapaqpas kisu ruranapaqpas sumaq pacham",
              resumen: "Allin p'unchaykunam ch'uya lichita hurqunapaq qhatuman kisuta apanapaqpas.",
              queMirar: [
                "Purungukunata, baldekunata t'impusqa unuwan sapa p'unchay maqlliy.",
                "Ruphaypi awinata ch'akichispa waqaychay qasa killakunapaq.",
                "Qhatupi lichi kisu chaninta qhawariy allin chaninpi rantikunaykipaq.",
              ],
            },
        pastos: {
          titulo: "Allin wirayuq lichipaq awinawan alphalphawan",
          puntos: [
            "Ch'aki awinawan ch'akichisqa alphalphawan mikhusqa wakaqa kisu ruranapaq allin lichitam qun.",
            hayLluvia
              ? "T'uruyuq pastuta utaq sinchi ch'aran alphalphataqa ama quychu; waka wiksata unquchinman."
              : "Ch'aki awina q'ipikunata wasi ukhupi waqaychay wata hunt'a lichi mana pisiyananpaq.",
            "Maqllisqa upyanapi ch'uya unuta sapa p'unchay quy.",
          ],
        },
        salud: {
          titulo: "Waka ñuñuta kisu wasitawan ch'uya hap'iy (SENASA)",
          puntos: [
            "Manaraq ch'awachkaspa waka ñuñuta maqllispa ch'akichiy, mastitis unquy mana haykunanpaq.",
            hayFrio
              ? "Kisu rurana wasimanqa ñut'u hallp'apas chiri wayrapas amam haykunanchu."
              : "Purungukunatapas kisukunatapas llanthupi (sombra) waqaychay.",
            "SENASA hampikunawan qallutaka (alikuya) khuruta hampiy; chayqa lichita anchata pisiyachin.",
          ],
        },
        cobertizo: {
          titulo: "Ch'awana chiqa, kisu waqaychana ñanwan",
          puntos: [
            "T'uru puñuna kanchataqa ch'uya lichi ch'awana chiqamanta t'aqay.",
            ctx.cercaRio
              ? "Mayu qayllapi kaspaqa para p'unchaykunapaq huk allin ñanta qhawariy lichi mana qhipakunanpaq."
              : "Ch'awana wasipas kisu waqaychanapas mana para sut'uqniyuq (sin goteras) kanan.",
            "Kisukunataqa ch'uya k'ullu patapi churay, amapuni pampapichu.",
          ],
        },
      };

    case "becerros":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Waka uñakunata paqariy qasamanta allinta amachay",
              resumen:
                "Waka uñakunaqa paqariy chiriwanmi utqaylla uhu unquywan (neumonía) utaq q'icha unquywan (diarrea) hap'ichikunku.",
              queMirar: [
                "Waka uñataqa qatasqa ch'aki wasi ukhupi, ch'aki ichhu patapi puñuchiy.",
                "Ama ch'aran pampapi nitaq hawapi tutan saqiychu.",
                "Paqaristin qhuñayuqchu, uhuyuqchu icha mana ñuñuy munaqchu kachkan, chayta qhawariy.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Waka uñakunata ch'aran pampamantapas q'ichamantapas hark'ay",
              resumen: "Parawan t'uruwanqa waka uñaq wiksanta ch'aranchan, chaymantam q'icha unquy hamun.",
              queMirar: [
                "Ch'aran ichhu puñunantaqa utqaylla ch'aki ichhuwan t'ikray.",
                "Ch'uya unullata upyachiy, amapuni quchachasqa t'uru unutachu.",
                "Para utaq chikchi chayamuptinqa qatasqa kanchapi waqaychay.",
              ],
            }
          : {
              titulo: "Waka uña wiñananpaq sumaq llamp'u pacham",
              resumen: "Allin p'unchaykunam waka uña lichiwan, llullu q'achuwan ch'uya unuwan kallpachakunanpaq.",
              queMirar: [
                "Sinchi ruphay pachapiqa llanthuyuq chiqata quy.",
                "Unu baldekunata sapa p'unchay maqlliy q'icha unquy mana kananpaq.",
                "Vitaminankunatapas SENASA hampinkunatapas mit'anpi quy.",
              ],
            },
        pastos: {
          titulo: "Waka uñapaq lichi, llullu awina ch'uya unuwan",
          puntos: [
            hayLluvia
              ? "Ama tutamanta para ch'aran pastuta mikhuchiychu: wiksanta punkichispa q'ichachinmanmi."
              : "Lichinwan kuska ch'akichisqa llullu awinata quy allinta wiñananpaq.",
            "Waka uñaq ununqa ch'uyam kanan, amam paqariy qasasqa unuchu kanan.",
            "Mikhunanqa k'ullu patapi ch'aki waqaychasqam kanan.",
          ],
        },
        salud: {
          titulo: "Neumonía uhumanta q'ichamantawan hark'ay (SENASA)",
          puntos: [
            hayFrio
              ? "Sinchi chiripiqa veterinariowan vitamina (A-D-E) churachiy uñata kallpachanapaq."
              : "Q'icha unquyta rikuspaqa t'aqay, ch'uya unuta quspa veterinariota waqyay.",
            "Chayraq paqariq uñaq pupunta (ombligo) hampiy, ñawpaq lichintataq (calostro) ñuñuchiy.",
            "SENASA vacunakunata huch'uyninmantapacha hunt'ay.",
          ],
        },
        cobertizo: {
          titulo: "Waka uñapaq ch'aki puñuna qatasqa uyu",
          puntos: [
            "Kimsa ladumanta pirqasqa k'uchum kanan paqariy chiri wayrata hark'anapaq.",
            "Ch'aki ichhuta utaq k'ullu tarimata churay pampa chirimanta hark'anapaq.",
            ctx.cercaRio
              ? "Para pachapiqa amapuni mayu patapi uñakunata wataychu."
              : "Uña kancha muyuriqpi yarqhata ruray para unu mana haykunanpaq.",
          ],
        },
      };

    case "toros":
      return {
        resumenClima: hayLluvia
          ? {
              titulo: "Wirayachiq turuq wiksantapas kancha pampatapas qhawariy",
              resumen:
                "Wirayachiq turuqa wiksanmanta sasam; ch'aran pastupas q'uñirisqa mikhuypas aychanta pisiyachin.",
              queMirar: [
                "Ama ch'aran alphalphata quychu; ch'aki awinawan ichhuwan chaqruy.",
                "Mikhuna patakunata ch'uyata qatasqata hap'iy.",
                "Qhatumanta chayraq apamusqa turukunataqa samachispa qhawariy.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Tuta chirimanta kanchata amachay turu mana tulluyananpaq",
              resumen: "Tuta sinchita chiriptinqa turuqa q'uñikunanpaqmi mikhusqanta tukupun, manataq utqaylla wirayanchu.",
              queMirar: [
                "Chiri wayra haykumuq laduta pirqawan utaq mallawan hark'ay.",
                "Sapa p'unchay kaq tupullapi chalata, awinata mikhunantawan quy.",
                "Huk llaqtamanta rantisqa turukuna uhuyuqchu qhuñayuqchu kachkanku, chayta qhawariy.",
              ],
            }
          : {
              titulo: "Turu wirayachinapaqpas qhatuman apanapaqpas allin pacham",
              resumen: "Sumaq pacham sapa p'unchay mikhunanta qunapaq rantikuyta wakichinapaqpas.",
              queMirar: [
                "Sapa p'unchay kaq horallapi mikhunantapas ch'uya unutapas quy.",
                "Balanceado mikhunatapas chalatapas ch'aki wasipi waqaychay.",
                "Musuq turukunataqa qallutaka hampiwan vitaminawan qallariy.",
              ],
            },
        pastos: {
          titulo: "Wirayachinapaq chala, alphalpha ch'aki awinawan",
          puntos: [
            "Amapuni qunqaylla mikhunanta t'ikraychu, nitaq ch'aran alphalphata mana ch'akichispa quychu.",
            hayLluvia
              ? "Ch'aran pachapiqa balanceado mikhuypas chalapas utqayllam qurayapun (hongos); k'ullu patapi qatasqata waqaychay."
              : "Q'umir pastutaqa ch'aki awinawan chaqruy wiksa mana punkinanpaq.",
            "Ch'aki awinaykita chalaykitapas yupaychakuy mikhuna chanin wichariptin mana pisinanpaq.",
          ],
        },
        salud: {
          titulo: "Qhatumanta rantisqa turukuna qhali kaynin",
          puntos: [
            "Qhatumanta musuq turuta rantispaqa wakinmanta t'aqay huk p'unchaykuna purisqanmanta samananpaq.",
            hayFrio
              ? "Tuta chiri wayraqa musuq turukunaman uhu unquyta apamun; qatasqa kanchapi waqaychay."
              : "Qallariypi qallutaka (alikuya) khurukuna hampita quy mikhusqan aychaman t'ikrakunanpaq.",
            "Wiksan utqaylla punkiptin utaq sinchi q'icha kaptinqa veterinariota utqaylla waqyay.",
          ],
        },
        cobertizo: {
          titulo: "Turu kancha, mikhuna pata qhatu ñanwan",
          puntos: [
            "Qatasqa mikhunapi mikhuchiy, ama t'uru pampamanta mikhuchunchu.",
            ctx.cercaRio
              ? "Mayu patamanta karunchay, rantiq camión haykuna ñantataq qhawariy."
              : "Kancha pampa ch'aki kananpaq yarqhata kichay turu allinta samaspa wirayananpaq.",
            "Manaraq qhatuman apachkaspa ñanta qhawariy.",
          ],
        },
      };

    case "ovejas":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Uwiha uñakunatapas mamankunatapas qasamanta amachay",
              resumen: "Paqariy qasapas chikchipas uchuy uwiha uñakunata chichu uwihakunatam ñawpaqta waqllichin.",
              queMirar: [
                "Manaraq inti yaykuchkaptin uñayuq mamakunata qatasqa kanchaman wisq'ay.",
                "Paqariy qasasqa pastumanqa ama sinchi tutamanta qarquychu.",
                "Qasa p'unchaykunapaq ch'aki awinata waqaychay.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Uwiha sillukunata t'urumanta amachay, quchachasqa unumanta karunchay",
              resumen:
                "Kanchapi achka t'uruqa uwiha silluta llamp'uyachispa wist'uyachin (cojera), quchachasqa unutaq qallutaka khuruta apamun.",
              queMirar: [
                "Puñuna kanchamanta t'uruta hurquy utaq ch'aki kanchaman t'ikray.",
                "Ama quchachasqa bofedalpi sapa p'unchay michiychu.",
                "Achka para p'unchaykuna qhipaman chakinkunatapas q'ichatapas qhawariy.",
              ],
            }
          : {
              titulo: "Uwiha michinapaqpas awina waqaychanapaqpas allin pacham",
              resumen: "Llamp'u pacham pampapi michinapaq ch'aki q'achuta waqaychanapaqpas.",
              queMirar: [
                "Qasa killakunapaq awinata rutuspa ch'akichiy.",
                "Kancha pirqakunata, qatantapas upyanakunatapas allichay.",
                "SENASA hampiy mit'ata hunt'ay.",
              ],
            },
        pastos: {
          titulo: "Pampa pastu, ch'aki awina wiksa qhawaywan",
          puntos: [
            hayFrio
              ? "Qasaqa pampa pastuta ruphapunmi; kanchapi ch'aki awinata quy mamakuna lichiyuq kananpaq."
              : "Ñawpaq parakuna qhipamanqa ama sinchi llullu pastuta qunqaylla achkata mikhuchiychu.",
            "Quchachasqa unupiqa qallutaka ch'urum kawsan; michina pampakunata muyuchispa t'ikray.",
            "Awina q'ipikunata rumi utaq k'ullu patapi waqaychay.",
          ],
        },
        salud: {
          titulo: "Uwihakunapaq uñakunapaqpas qhali kay (SENASA)",
          puntos: [
            hayFrio
              ? "Qasawan chikchiwanqa uwiha uñakunata neumonía q'ichawan hap'in; vitamina (A-D-E) churay."
              : "Ch'aran pachapiqa chaki sillukunata, qarachita usa khurutapas qhawariy.",
            "SENASA vacunakunawan (enterotoxemia, carbunco) uywa tamaykita amachay.",
            "Tamamanta qhipakuq uwihata rikuspaqa utqaylla qhawariy.",
          ],
        },
        cobertizo: {
          titulo: "Uwiha kancha, qatasqa wasi michina ñanwan",
          puntos: [
            "Wayra hamuq ladumanta pirqasqa qatasqa kanchaqa qasa tutakunapi uñakunata wañuymanta qispichin.",
            ctx.cercaRio
              ? "Urqu patapi paraptinqa ama hatun wayq'ukunata uwihawan chimpachiychu."
              : "Puñuna kancha muyuriqpi yarqhata kichay pampa ch'aki kananpaq.",
            "Chayraq wachakuq mamakunapaq ch'aki ichhuyuq k'uchuta wakichiy.",
          ],
        },
      };

    case "alpacas":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Puna patapi sinchi qasa: paqucha uñakunata amachay",
              resumen:
                "Puna patapiqa sinchi qasapas rit'ipas pastuta ruphapun, chayraq paqariq paqucha uñakunatataq utqaylla chiriyachin.",
              queMirar: [
                "Tutanqa uchuy paqucha uñakunata mamankunatawan qatasqa kanchaman wisq'ay.",
                "Rit'i utaq sinchi qasa chayamunanpaq ch'aki awina q'ipikunata wakichiy.",
                "Pastu pisiptinqa uywakunaq simintapas silluntapas qhawariy.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Puñuna kanchata ch'akita hap'iy, uqhukunatataq (bofedales) muyuchiy",
              resumen:
                "Sapa p'unchay paraptinqa t'uru puñuna kancham q'icha unquytapas qarachitapas (sarna) rikhurichin.",
              queMirar: [
                "Ama t'uru patapi puñuchiychu; pata ch'aki chiqapi puñuna kanchata churay.",
                "Uqhu (bofedal) michinakunata t'ikray qallutaka khuru mana mirananpaq.",
                "Ch'isi chikchi para qhipaman paqucha uñakunata allinta qhawariy.",
              ],
            }
          : {
              titulo: "Uqhupipas punapipas paqucha michinapaq allin pacham",
              resumen: "Llamp'u p'unchaykunam paqucha michinapaq, millmanta qhawarinapaq ch'aki awinata waqaychanapaqpas.",
              queMirar: [
                "Chiri killakunapaq ch'aki awinata qatasqa wasipi waqaychay.",
                "Qarachita (sarna) utaq usata qhawarispa hampiy.",
                "Qatasqa kanchatapas upyanakunatapas ch'uyata hap'iy.",
              ],
            },
        pastos: {
          titulo: "Uqhukuna (bofedales), ichhu waqaychasqa awinawan",
          puntos: [
            hayFrio
              ? "Qasa utaq rit'i pampa pastuta qataptinqa waqaychasqa ch'aki awinawan yanapay uywa mana tulluyananpaq."
              : "Uqhu michina chiqakunata muyuchiy pastu kutirinanpaq khurukunapas pisiyananpaq.",
            "Puñuna kancha qayllapi quchachasqa qhilli unutaqa ama upyachiychu.",
            "Ch'aki awinataqa qatasqa wasipi k'ullu patapi waqaychay.",
          ],
        },
        salud: {
          titulo: "Paqucha uña qhaway SENASA hampiwan",
          puntos: [
            hayFrio
              ? "Uchuy paqucha uñakunaqa qatasqa wasitapas vitaminatapas (A-D-E) necesitanku neumoníamanta q'ichamantawan qispinankupaq."
              : "Ch'aran pachapiqa chakinpi ninrinpi qarachita qhawariy, uñakunapitaq q'icha (enterotoxemia) unquyta hark'ay.",
            "SENASA hampiy vacunakunata mit'anpi hunt'ay.",
            "Mamakunaq wachakuna chiqantaqa ch'uyata ch'akita hap'iy.",
          ],
        },
        cobertizo: {
          titulo: "Pata hallp'api qatasqa kancha puñunakunawan",
          puntos: [
            "Qatasqa kanchataqa inti lluqsimuy qhawaq ch'aki qhatapi sayachiy, sinchi wayramanta hark'asqa.",
            ctx.cercaRio
              ? "Urqu patapi paraptinqa ama wayq'u patapi tamata saqiychu."
              : "Puñuna kancha muyuriqpi yarqhakunata ruray unu mana quchachakunanpaq.",
            "Uñayuq mamakunallapaq huk qatasqa ch'aki k'uchuta t'aqay.",
          ],
        },
      };

    case "chanchos":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Uchuy khuchi uñakunata tuta chirimanta qataykuy",
              resumen: "Uchuy khuchi uñakunaqa ch'aran kanchapi paqariy wayrawan utqayllam chiriyaspa unqunku.",
              queMirar: [
                "Khuchi uñakunaq k'uchunman ch'aki ichhuta utaq virutata churay.",
                "Chiri wayra haykumuq hutk'ukunata pirqapi wisq'ay.",
                "Ch'uya unutapas ch'aki mikhunatapas quy.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Khuchi kanchata ch'uyata, mana quchachasqa unuyuqta hap'iy",
              resumen: "Parawanqa t'urum khuchi wanuwan chaqrukuspa q'icha unquytapas qurakunatapas rikhurichin.",
              queMirar: [
                "Qatantapas yarqhakunatapas allichay para unu kanchaman mana haykunanpaq.",
                "Sarata, afrechota utaq balanceadota k'ullu patapi qatasqata waqaychay.",
                "Kancha pampata pichay; q'ichayuq khuchitataq utqaylla t'aqay.",
              ],
            }
          : {
              titulo: "Khuchi wirayachinapaqpas kancha pichanapaqpas allin pacham",
              resumen: "Sumaq p'unchaykunam khuchi kanchata wayrayachispa ch'uyata hap'inapaq.",
              queMirar: [
                "Mikhunakunatapas upyanakunatapas sapa p'unchay maqlliy.",
                "Ruphay p'unchaykunapi chiri ch'uya unuta churarayay.",
                "SENASA peste porcina vacunata hunt'ay.",
              ],
            },
        pastos: {
          titulo: "Ch'aki mikhuna, sara ch'uya unuwan",
          puntos: [
            hayLluvia
              ? "Sarata, afrechota k'ullu patapi tapaykuspa waqaychay: qurasqa (moho) mikhunaqa khuchita utqaylla unquchin."
              : "Wayk'una wasimanta puchuq mikhunataqa allinta qhawarispa quy, amapuni ismusqatachu.",
            "Khuchiqa ch'uya upyanapi sapa p'unchay ch'uya unuta necesitan.",
            "Mikhunanta mit'anpi waqaychay wirayaynin mana sayananpaq.",
          ],
        },
        salud: {
          titulo: "Khuchi qhali kay (SENASA)",
          puntos: [
            "SENASA peste porcina clásica vacunata hunt'aypuni tukuy uywaykita amachanapaq.",
            hayFrio
              ? "Chiri wayrawan ch'aran pampawanqa khuchi uñakunaman uhutapas q'ichatapas apamun."
              : "Pirqaman khitukuspaqa qarachita (sarna) khurukunatawan hampiy.",
            "Qhatumanta musuq khuchita rantispaqa iskay simanata t'aqasqata uyway.",
          ],
        },
        cobertizo: {
          titulo: "Khuchi kancha, qata unu lluqsiywan",
          puntos: [
            "Kancha pampaqa hawaman tumpa uraykuqmi kanan maqlliptiyki unu mana sayananpaq.",
            ctx.cercaRio
              ? "Amapuni kancha qhillita mayuman wikch'uychu nitaq mayu patapi kanchata ruraychu."
              : "Kuskin kanchataqa qataykuy ruphaymantapas paramantapas hark'anapaq.",
            "Chiri wayra waqtamuq laduta pirqawan utaq plásticowan wisq'ay.",
          ],
        },
      };

    case "cuyes":
      return {
        resumenClima: hayLluvia
          ? {
              titulo: "Quwikunapaq: ch'aran alphalphamanta ch'aran puñunamantawan cuidakuy",
              resumen:
                "Parawan ch'aran alphalphata quptiyki utaq pozakuna ch'aran kaptinqa quwiq wiksan punkispa utqayllam wañunman.",
              queMirar: [
                "Alphalphatapas chalatapas wasi ukhupi ch'akichiy (orear) manaraq pozaman churachkaspa.",
                "Ch'aran puñuna ichhuta utqaylla t'ikray, kalamina sut'uqkunatapas allichay.",
                "Rutusqa pastutaqa ama huñusqata montoychu, q'uñirispa waqllipunmanmi.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Quwi wasiman chiri wayra mana haykunanpaq hark'ay",
              resumen: "Quwi uñakunaqa paqariy chiri wayrawan qhuñawan neumoníawan utqayllam unqunku.",
              queMirar: [
                "Tutanqa ventana cortinakunata uraykachiy, inti lluqsimuptintaq kichariy.",
                "Uñayuq mamakunaq pozanman ch'aki ichhuta churay.",
                "Punkukunapipas qatapipas hutk'ukuna mana kananpaq qhawariy.",
              ],
            }
          : {
              titulo: "Quwi wasita pichanapaqpas wayrayachinapaqpas allin pacham",
              resumen: "Llamp'u simanam pozakunata pichanapaq, alphalphata ch'akichinapaq uñakunata qhawanapaqpas.",
              queMirar: [
                "Ruphay horaskunapi ventanata kichay mana millay q'apay kananpaq.",
                "Ch'aki mikhunata utaq balanceadota quspaqa ch'uya unutapas churay.",
                "Urqukunata, chinakunata uñakunatawan sayayninman hina t'aqay.",
              ],
            },
        pastos: {
          titulo: "Quwipaq ch'akichisqa alphalpha ch'aki mikhunawan",
          puntos: [
            hayLluvia
              ? "Hatun kamachiy: AMAPUNI para ch'aran alphalphata chaylla rutusqata quychu; wasi ukhupi mast'arispa ch'akichiy."
              : "Rutusqa alphalphataqa ama wisq'asqa kustalpi waqaychaychu, q'uñirispan quwita unquchin.",
            "Afrecho utaq balanceado kustalkunata k'ullu patapi churay.",
            "Pastutaqa forrajera rejillapi churay ama saruspa qhillichanankupaq.",
          ],
        },
        salud: {
          titulo: "Quwi pozakunapi qhali kay",
          puntos: [
            hayFrio
              ? "Quwikuna achhiqta uyarispaqa tuta hutk'ukunata wisq'ay, ch'aran puñunatataq pichay."
              : "Ch'aran q'uñipiqa usa, ita (ácaros) rikhurinmi; ch'usaq pozakunata iskuwan (cal) pichay.",
            "Ch'achara, llakisqa utaq q'ichayuq quwitaqa chaylla wakinmanta t'aqay.",
            "Quwi wasiman allqu, michi utaq huk'ucha haykunanta hark'ay.",
          ],
        },
        cobertizo: {
          titulo: "Quwi wasi, cortinakuna yarqhakunawan",
          puntos: [
            "Malla ventanakunapi plástico utaq kustal cortinata churay tutan parapiwan wisq'anapaq.",
            ctx.cercaRio
              ? "Mayu qayllapi kaspaqa pata ch'aki chiqapi quwi wasita sayachiy."
              : "Quwi wasi muyuriqpi yarqhata pichay pampamanta unu mana haykunanpaq.",
            "Sumaq k'anchayniyuq kachun, ichaqa ama chiqan wayra pozakunaman waqtachunchu.",
          ],
        },
      };

    case "aves":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Wallpa wasita paqariy chirimanta qhuña unquymantawan amachay",
              resumen:
                "Paqariy chiri wayraqa runtu wachayta pisiyachin, wallpakunamantaq chiwchikunamantaq moquillo unquyta apamun.",
              queMirar: [
                "Tutanqa cortinakunata wisq'ay patanpi samananpaq uchuyllata saqispa.",
                "Pampanpi ch'aki virutata utaq ichhuta hap'iy.",
                "Sapa tutamanta upyanakunata maqllispa ch'uya unuta quy.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Wallpa wasi pampata ch'akita hap'iy",
              resumen: "Ch'aran pampawanqa q'icha unquy rikhurispa wallpakunata unquchin.",
              queMirar: [
                "Punku qayllapi ch'aran puñunata ch'akiwan t'ikray.",
                "Saratapas balanceadotapas tapasqa k'ullu patapi waqaychay.",
                "Hawa patiopi quchachasqa unuta chinkachiy.",
              ],
            }
          : {
              titulo: "Wallpa uywanapaqpas runtu wachanapaqpas allin pacham",
              resumen: "Llamp'u simanam wallpa wasita ch'uyata hap'inapaq.",
              queMirar: [
                "Ruphay horaskunapi wallpa wasita wayrayachiy.",
                "Sapa p'unchay ch'uya unuta quy.",
                "SENASA Newcastle vacunata qhawariy.",
              ],
            },
        pastos: {
          titulo: "Sara, balanceado ch'uya unuwan",
          puntos: [
            hayLluvia
              ? "Ch'aran saraqa qurayapunmi (hongos); ch'aki patapi waqaychay."
              : "Ch'uya mikhunakunapi kaq horallapi mikhuchiy.",
            "Qhelli unum wallpakunapi q'ichata rikhurichin: sapa p'unchay upyanakunata maqlliy.",
            "Quchachasqa unu qayllapiqa ama pastuta mikhuchiychu.",
          ],
        },
        salud: {
          titulo: "Moquillo unquymanta hark'ay SENASA vacunawan",
          puntos: [
            "Newcastle vacunata (SENASA) mit'anpi hunt'ay.",
            hayFrio
              ? "Qhuruqta utaq punkisqa ñawiyuq wallpata rikuspaqa t'aqay, tuta wayramantataq wasita hark'ay."
              : "Wachana k'uchukunapi itata usatawan pichaspa chinkachiy.",
            "Qhatumanta rantisqa musuq wallpakunataqa ñawpaqta t'aqaspa qhawariy.",
          ],
        },
        cobertizo: {
          titulo: "Wallpa wasi, wachanakuna yarqhawan",
          puntos: [
            "Mana sut'uqniyuq qatata wayra hark'aq cortinatawan churay.",
            ctx.cercaRio
              ? "Mayu lluqllamanta karu pata chiqapi wallpa wasita churay."
              : "Wallpa wasi muyuriqpi yarqhata ruray para unu ayqinanpaq.",
            "Puñuna k'aspikunata (perchas) patapi churay chiri pampapi mana puñunankupaq.",
          ],
        },
      };

    case "vacas":
    default:
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Paqariy chiripiqa lichiykitapas ch'aki awinaykitapas waqaychay",
              resumen:
                "Qasa tutakunapiqa wakaqa q'uñikunanpaqmi kallpanta tukun; q'achupas ch'uya unupas pisiptinqa lichin pisiyapunman.",
              queMirar: [
                "Ch'aki awina q'ipikunata qatasqa wasipi waqaychay balanceadopi mana sinchi qullqita tukunapaq.",
                "Tutamanta manaraq ch'awachkaspa ch'uya unuta (ama qasasqatachu) quy.",
                "Qatasqa kanchapi paqariy chiri wayra haykumuq hutk'ukunata wisq'ay.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Waka puñuna kanchatapas ch'aran pastutapas qhawariy",
              resumen:
                "Parawanqa waka puñunapi t'uru hunt'an, sinchi ch'aran alphalphataq wakaq wiksanta punkichinman.",
              queMirar: [
                "Puñuna kanchamanta t'uruta hurquy, yarqhatataq kichay unu mana quchachakunanpaq.",
                "Tutamanta sinchi ch'aran alphalphataqa ama chayllata quychu; ch'aki awinawan utaq ichhuwan chaqruy.",
                "Lichi purungukunatapas ch'aki awinaykitapas k'ullu patapi waqaychay.",
              ],
            }
          : {
              titulo: "Lichi ch'awanapaqpas awina waqaychanapaqpas sumaq pacham",
              resumen:
                "Llamp'u simanam awina alphalpha pastuykikunata qhawanapaq, qatasqa kanchata upyanakunatapas allichanapaq.",
              queMirar: [
                "Ch'aki ruphay p'unchaykunapi awinata rutuspa ch'akichiy waqaychanapaq.",
                "Upyanakunatapas mikhuna patakunatapas ch'uyata hap'iy.",
                "SENASA vacunakunatapas qallutaka hampitapas mit'anpi hunt'ay.",
              ],
            },
        pastos: {
          titulo: "Wakaykikunapaq awina, alphalpha pastuwan",
          puntos: [
            hayLluvia
              ? "Tutamanta para ch'aran alphalphaqa waka wiksata punkichinmanmi (timpanismo). Tumpata ch'akichiy utaq ch'aki ichhuwan chaqruy."
              : "Ruphaywan awinaykita ch'akichispa waqaychay qasa killakunapi mikhuna mana pisinanpaq.",
            hayLluvia
              ? "Quchachasqa unuyuq uqhukunapiqa ama michiychu: chaypim qallutaka (alikuya) ch'uru kawsan, wakaq kukupinta (hígado) unquchiq."
              : "Ch'aki awinataqa pata ch'aki chiqapi waqaychay mana ch'aranchananpaq.",
            "Mikhuna q'ipikunata qhawariy: ch'aranchakuspaqa qurayaspa lichita pisiyachin.",
          ],
        },
        salud: {
          titulo: "Wakaykikunaq qhali kaynin (SENASA yanapay)",
          puntos: [
            hayLluvia
              ? "Kanchapi t'uru kaptinqa manaraq ch'awachkaspa ñuñunkunata allinta maqlliy mastitis mana kananpaq."
              : "Musuq llullu pastuman t'ikraspaqa wiksanta qhawariy vitaminawan yanapaspa.",
            "SENASA vacunakunawan (carbunco / yana chaki) mit'anpi amachay.",
            "Llakisqa, ruphapakuq utaq mana mikhuy munaq wakata rikuspaqa veterinariota utqaylla waqyay.",
          ],
        },
        cobertizo: {
          titulo: "Qatasqa kancha, puñuna chiqa watasqa wakawan",
          puntos: [
            ctx.cercaRio
              ? "Mayu qayllapi kaspaqa, urqu patapi paraptin amapuni mayu patapi wakata watasqata (punto fijo) saqiychu."
              : "Chakrapi watasqa wakakunapaqqa sinchi paramanta chikchimantawan qatasqa chiqata wakichiy.",
            "Qatasqa kanchaq tichunta allichay paqariy chiri wayra mana haykunanpaq.",
            "Kancha muyuriqpi uchuy yarqhata ruray para unu hawaman lluqsinanpaq.",
          ],
        },
      };
  }
}

export function getConsejoTemperaturaQuechua(params: {
  actividad: "AGRICOLA" | "PECUARIO" | "PYME";
  heladaFuerte: boolean;
  nocheFria: boolean;
  hayCalorDia: boolean;
  max7d: number | null;
  nombreProdQuechua: string;
  nombreAnimalQuechua: string;
}): string {
  const { actividad, heladaFuerte, nocheFria, hayCalorDia, max7d, nombreProdQuechua, nombreAnimalQuechua } = params;
  if (actividad === "PECUARIO") {
    if (heladaFuerte) {
      return `Paqariy sinchi qasamanta ${nombreAnimalQuechua} uñakunata qatasqa ch'aki kanchapi amachay, ama qasasqa pastuman tutamanta qarquychu.`;
    }
    if (nocheFria) {
      return `Chiri tutakunapaq (${nombreAnimalQuechua}): kanchapi ch'aki ichhu puñunata wakichiy, tutamantataq mana qasasqa unuta quy.`;
    }
    if (hayCalorDia && max7d !== null) {
      return `Ruphay p'unchaykunapaq (${Math.round(max7d)} °C · ${nombreAnimalQuechua}): chawpi p'unchaypi llanthuta ch'uya chiri unutawan churarayay.`;
    }
    return `Allin llamp'u pacha (${nombreAnimalQuechua}): manam sinchi qasa kanchu, p'unchaytaq michinapaq sumaq kachkan.`;
  }

  if (actividad === "AGRICOLA") {
    if (heladaFuerte) {
      return `Paqariy sinchi qasamanta ${nombreProdQuechua} chakraykipi llullu raphikunata amachay, saphinmantaq hallp'ata yapaykuy (aporque).`;
    }
    if (nocheFria) {
      return `Chiri tutakunapaq (${nombreProdQuechua}): tutamanta raphikunata qhawariy, raphi kallpachaq wanuwan yanapaykuy.`;
    }
    if (hayCalorDia && max7d !== null) {
      return `Ruphay p'unchaykunapaq (${Math.round(max7d)} °C · ${nombreProdQuechua}): tutamanta utaq ch'isiyaykuyta qarpay hallp'a mana ch'akinanpaq.`;
    }
    return `Allin llamp'u pacha (${nombreProdQuechua}): manam tuta qasa kanchu, p'unchay ruphaywantaq chakrayki sumaqta wiñanqa.`;
  }

  if (heladaFuerte) {
    return "Unu cañeríakunata qataykuy, chirimanta waqllikuq rantikunakunata waqaychay, paqaristintaq q'uñi p'achawan lluqsiy.";
  }
  if (nocheFria) {
    return "Paqariy chiripaq q'uñi p'achata wakichikuy, qhatu wasiykitataq ch'akita hap'iy.";
  }
  if (hayCalorDia && max7d !== null) {
    return `Ruphay p'unchaykuna (${Math.round(max7d)} °C): rantikunaykikunata llanthupi waqaychay, qhatu wasiykitataq wayrayachiy.`;
  }
  return "P'unchaypas tutapas allin llamp'u pacham qhatuykipi hawkalla llamk'anaykipaq.";
}

export function getPlagasQuechua(ctx: {
  lluviaFuerte: boolean;
  lluviaModerada: boolean;
  heladaFuerte: boolean;
}): string {
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return "Sinchi parawan ch'aran hallp'awanqa chakra raphikunapi yana t'ikrakuna ('rancha' / qura unquy) utqayllam rikhurinman, saphintataq ismuchinman.";
  }
  if (ctx.heladaFuerte) {
    return "Paqariy qasawan p'unchay ruphaywanqa llullu raphikunata ruphapuspa kallpanta pisiyachin; chaymantam khurukuna haykunman.";
  }
  return "Ch'aran pachamanta ruphayman t'ikrakuspanmi raphi uraypi khurukuna utaq yana t'ikrakuna rikhurinman.";
}

export function getSaludFamiliarQuechua(ctx: {
  lluviaFuerte: boolean;
  lluviaModerada: boolean;
  heladaFuerte: boolean;
  nocheFria: boolean;
}): string {
  if (ctx.heladaFuerte || ctx.nocheFria) {
    return "Paqariy chiriwan qasawanqa wawakunatapas kuraq tayta-mamakunatapas uhu (tos) qhuña unquywan utqayllam hap'inman. Tutamanta lluqsispaqa allinta p'achakuychik.";
  }
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return "Para p'unchaykunapi ch'aran p'achawan chakiwan puriyqa chiriyachikuytam apamun. Wasipiqa t'impusqa q'uñi unuta upyaychik.";
  }
  return "P'unchay ruphaywan tuta chiriwanqa cuidakunam: wawakunatapas kuraqkunatapas q'uñi p'achawan amachaychik.";
}
