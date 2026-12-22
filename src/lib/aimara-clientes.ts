import type { ContextoClimaPecuario, CrianzaPecuariaId } from "./pecuario-clientes";
import type { DatoCuriosoLocalidad } from "./datos-curiosos-localidad";

export type IdiomaClientes = "es" | "ay" | "qu";

/**
 * Los 5 distritos del piloto con población mayoritariamente aimara
 * (INEI Censos Nacionales / BDPI Ministerio de Cultura - Puno Sur y Huancané).
 */
export const DISTRITOS_AIMARAS_IDS = new Set<string>([
  "ilave-puno",
  "acora-puno",
  "desaguadero-puno",
  "yunguyo-puno",
  "huancane-puno",
]);

export function esDistritoAimara(distritoId: string): boolean {
  return DISTRITOS_AIMARAS_IDS.has(distritoId);
}

/**
 * Nombres de cultivos en aimara puneño (Alfabeto Oficial Aimara - MINEDU Perú).
 * Se incluye el nombre claro para que tanto hablantes monolingües como bilingües lo identifiquen al instante.
 */
export function getNombreCultivoAimara(productoId: string, fallbackNombre: string): string {
  switch (productoId) {
    case "papa":
      return "Ch'uqi (Papa)";
    case "quinua":
      return "Jupha (Quinua)";
    case "habas":
      return "Jawasa (Habas)";
    case "maiz":
      return "Tunqu (Maíz)";
    case "arveja":
      return "Arwija";
    default:
      return fallbackNombre;
  }
}

/**
 * Nombres de crianzas pecuarias en aimara del altiplano puneño.
 * Nota dialectal: en aimara de Puno alpaca es "Allpachu" (no "Paqucha", que es quechua).
 */
export function getNombreCrianzaAimara(crianzaId: CrianzaPecuariaId, fallbackNombre: string): string {
  switch (crianzaId) {
    case "vacas":
      return "Waka (Vacas)";
    case "queseria":
      return "Millk'i · Kisu";
    case "becerros":
      return "Waka qallu (Crías)";
    case "toros":
      return "Turillu (Toros)";
    case "ovejas":
      return "Iwija (Ovejas)";
    case "alpacas":
      return "Allpachu (Alpacas)";
    case "chanchos":
      return "Khuchi (Chanchos)";
    case "cuyes":
      return "Wank'u (Cuyes)";
    case "aves":
      return "Wallpa (Gallinas)";
    default:
      return fallbackNombre;
  }
}

/** Días de la semana en aimara (MINEDU) con abreviatura de referencia para lectura rápida */
const DIAS_SEMANA_AIMARA = [
  "Willküru (Dom)",
  "Phaxsüru (Lun)",
  "Atüru (Mar)",
  "Warüru (Mié)",
  "Illapüru (Jue)",
  "Urüru (Vie)",
  "Kurmüru (Sáb)",
];

export function formatDiaCortoAimara(isoDate: string, idx: number): string {
  if (idx === 0) return "Jichhüru (Hoy)";
  if (idx === 1) return "Qharüru (Mañana)";
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0));
    const dow = dt.getUTCDay();
    const dayNum = dt.getUTCDate();
    return `${DIAS_SEMANA_AIMARA[dow] || ""} ${dayNum}`;
  } catch {
    return isoDate;
  }
}

export function getLluviaDiaAimara(pptMm: number): {
  label: string;
  color: string;
  tipo: "fuerte" | "mod" | "lig" | "seco";
} {
  if (pptMm >= 15) {
    return {
      label: "Walja jallu ( Fuerte )",
      color: "text-red-700 bg-red-50 border-red-200",
      tipo: "fuerte",
    };
  }
  if (pptMm >= 5) {
    return {
      label: "Tumpa jallu ( Moderada )",
      color: "text-amber-800 bg-amber-50 border-amber-200",
      tipo: "mod",
    };
  }
  if (pptMm >= 1) {
    return {
      label: "Jisk'a jallu ( Llovizna )",
      color: "text-sky-800 bg-sky-50 border-sky-200",
      tipo: "lig",
    };
  }
  return {
    label: "Lupi / Wajsa ( Seco )",
    color: "text-emerald-800 bg-emerald-50 border-emerald-200",
    tipo: "seco",
  };
}

/** Datos curiosos ("¿Yatiyätati...?") en aimara para los 5 distritos aimaras */
const DATOS_CURIOSOS_AIMARA: Record<string, DatoCuriosoLocalidad> = {
  "ilave-puno": {
    sabiasQue:
      "¿Yatiyätati? Ilave markax waka, iwija ukhamarak allpachu uywañanxa wali ch'amani aymara markawa.",
    consejo:
      "Utachata wajsa uyuxa uywa qallunakaruw willjta thayatsa juyphitsa sum jark'aqi.",
  },
  "acora-puno": {
    sabiasQue:
      "¿Yatiyätati? Ácora markanxa waka uywañampi, ch'uqi ukhamarak jupha yapuchañampiw wila masinakax irnaqapxi.",
    consejo:
      "Janïr jallu purinkipan uma irpanaka q'umachañax yapumsa uywa uyumsa sum imani.",
  },
  "desaguadero-puno": {
    sabiasQue:
      "¿Yatiyätati? Desaguadero markax qhatu aljañansa uywa aljañansa jach'a thakhi markawa.",
    consejo:
      "Walja jallu urunakanxa juyra kustalanak patxaru uchañamawa, celularat Yape ukampis phuqhasmaxa.",
  },
  "yunguyo-puno": {
    sabiasQue:
      "¿Yatiyätati? Yunguyo markax Titicaca quta jak'an ch'uqi, jawasa, jupha yapuchañan wali uñt'atawa.",
    consejo:
      "Ch'uqiru pachan laq'achañax (aporque) willjta juyphit sum yapumaru jark'aqi.",
  },
  "huancane-puno": {
    sabiasQue:
      "¿Yatiyätati? Huancané markanxa waka, iwija uywañampi awina ukhamarak ch'uqi yapuchañampiw chikt'ata sarantapxi.",
    consejo:
      "Uywa uyu jan ñiq'ini imañax uywanakan kayupsa k'umar jakäwipsa sum jark'aqi.",
  },
};

export function getDatoCuriosoAimara(
  distritoId: string,
  fallback: DatoCuriosoLocalidad
): DatoCuriosoLocalidad {
  return DATOS_CURIOSOS_AIMARA[distritoId] || fallback;
}

/**
 * Parafraseo agroclimático en aimara para los cultivos del altiplano (papa, quinua, habas).
 * Redactado en trato directo al productor ("jumax") con conceptos del campo puneño.
 */
export function getAfectacionCultivoAimara(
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
        ? "Jichha phaxsinakanxa juphax jilaskiwa ukhamarak pänuja apsuskiwa."
        : "Achuqa (marzo) phaxsit llamayu (mayo) phaxsikamaw jupha apthapiñ pacha.";
    if (ctx.helada || ctx.lluviaFuerte) {
      return {
        titulo: "Chhijchhimpi walja jallumpix jupha pänujaruw usuchjaspa",
        resumen:
          "Juphax jisk'a thayaru sayt'asiwa, ukampis jach'a chhijchhix lawap p'akjaspa, walja jallusti jupha achuruw ch'iyarachaspa.",
        queMirar: [
          "Yapuman uma irpa (zanja) lurañamawa, jallu umax jan qutañapataki.",
          "Apthapiñ pachanxa wajsa utachata chiqaw jupha wañachañataki wakisi.",
          "Jupha laphinaka willjta uñakipañamawa.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Jupha yaputakix suma pachawa",
      resumen:
        "Janiw sinti juyphisa ni sinti jallusa utjkiti; juphax sum jilaski.",
      queMirar: [
        "Uma irpanaka q'uma imañamawa jutir jallunakataki.",
        "Jupha pänujanaka jan laq'uni (plaga) uñakipañamawa.",
        "Wajsa chiqa wakichañamawa jupha apthapiñataki.",
      ],
      epoca,
    };
  }

  if (productoId === "habas") {
    const epoca =
      mes >= 10 || mes <= 2
        ? "Jichha pachanxa jawasax jilaskiwa jan ukax panqaraskiwa."
        : "Achuqa (marzo) phaxsit juyphi phaxsikamaw jawasa apthapiñ pacha.";
    if (ctx.lluviaFuerte || ctx.lluviaModerada) {
      return {
        titulo: "Walja jallux jawasa laphiruw ch'iyarachaspa, saphipsa ñusayaspa",
        resumen:
          "Sapa uru jallukipanxa jawasa laphin ch'iyara ch'ixinakaw uñsti, panqarap tinkuyaspa.",
        queMirar: [
          "Sukanakan umax sum sarañapawa, janiw jawasa saphin qutañapakiti.",
          "Aynacha laphinakan ch'iyara ch'ixi jan ukax qhilla usu uñakipañamawa.",
          "Ch'uxña jawasa jan ukax wajsa jawasa aljañatakix thakhi uñch'ukiñamawa.",
        ],
        epoca,
      };
    }
    if (ctx.helada) {
      return {
        titulo: "Jach'a juyphimpi chhijchhimpix jawasa panqararuw nak'ayaspa",
        resumen:
          "Jawasax tumpa thayaru sayt'asiwa, ukampis panqara pachan jach'a juyphix achup apaqaspa.",
        queMirar: [
          "Willjtax jawasa panqaranaka uñakipañamawa.",
          "Saphiparu laq'a apkatañamawa thayat jark'aqañataki.",
          "Laphi ch'amañchañataki wanumpi yanapt'añamawa.",
        ],
        epoca,
      };
    }
    return {
      titulo: "Jawasa yaputakix suma pachawa",
      resumen: "Pachax llijukiwa jawasa jilañapataki ukhamarak panqarañapataki.",
      queMirar: [
        "Sukanaka q'uma imañamawa umax sum sarañapataki.",
        "Laphinaka jan laq'uni uñakipañamawa.",
        "Apthapiñ urunaka sum amtañamawa.",
      ],
      epoca,
    };
  }

  // Default: PAPA (Ch'uqi)
  const epoca =
    mes >= 9 && mes <= 11
      ? "Sata phaxsinakanxa ch'uqix satantatawa ukhamarak ch'uxña laphiw mistuski."
      : mes === 12 || mes <= 2
      ? "Jichha pachanxa ch'uqix jilaskiwa, uraq manqhan ch'uqi achux jach'aptaskiwa."
      : mes >= 3 && mes <= 6
      ? "Achuqa (marzo) phaxsit juyphi phaxsikamaw ch'uqi llamayuña (cosecha) pacha."
      : "Wajsa phaxsinakanxa qarpa umampikiw ch'uqi yapux utji.";

  if (ctx.helada || ctx.frio) {
    return {
      titulo: "Willjta juyphimpi chhijchhimpit ch'uqi laphi jark'aqaña",
      resumen:
        "Altiplanonxa juyphis chhijchhis puripanxa ch'uqi laphix jank'akiw nak'i (quema), uraq manqhansti janiw jach'aptjiti.",
      queMirar: [
        "Ch'uqi saphiru allkatañamawa (aporque alto) thayatsa umatsa jark'aqañataki.",
        "Pampa thaya chiqankiti jan ukax qullu k'uchunkiti, uk uñakipañamawa.",
        "Chhijchhi jan ukax juyphi qhipatxa laphi ch'amañchir wanu wakichañamawa.",
      ],
      epoca,
    };
  }
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return {
      titulo: "Walja jallumpix 'rancha' usuw uñstaspa, ch'uqis ñusjaspa",
      resumen:
        "Sapa uru jallukipanxa ch'uqi laphix ch'iyarachi ('rancha'), qutata umasti uraq manqhan ch'uqi ñusayi.",
      queMirar: [
        "Yapuman uma irpanaka (zanjas) jist'arañamawa umax mistuñapataki, jan ñiq'i lurañapataki.",
        "Laphinakan ch'iyara ch'ixinaka uñjasax rancha qullampi jark'aqañamawa.",
        "Ch'uqi kustalanaka wajsa lawxaru imañamawa, janiw laq'a patxaru uchañakiti.",
      ],
      epoca,
    };
  }
  return {
    titulo: "Ch'uqi jilañapatakix suma lliju pachawa",
    resumen:
      "Janiw sinti jallusa ni jach'a juyphisa utjkiti; ch'uqi aliw sum jilaski.",
    queMirar: [
      "Ch'uqi laphinaka ch'uxña ukhamarak jan ch'iyara ch'ixini uñakipañamawa.",
      "Uma irpanaka wakichañamawa jutir jallunakataki.",
      "Llamayuña (cosecha) phaxsitaki wajsa imañ uta wakichañamawa.",
    ],
    epoca,
  };
}

/**
 * Parafraseo pecuario completo en aimara puneño para todas las crianzas de Puno.
 * Se prioriza lenguaje claro de campo (uyu, wajsa awina, talpha laq'u / alikuya, ch'aran alphalpha).
 */
export function getCrianzaTextosAimara(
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
              titulo: "Ch'awaña q'uma imaña ukhamarak kisu aljañ thakhi uñch'ukiña",
              resumen:
                "Jallumpix thakhix ñiq'iptaspa, uyun ñiq'isti millk'irus kisurus q'añuchaspa.",
              queMirar: [
                "Janïr ch'awasa waka ñuñunaka ukhamarak purungunaka sum jariñamawa.",
                "Thakhi jist'antaspaxa, kisu lurañataki jayu ukhamarak molde wakichañamawa.",
                "Alwatpach millk'i jan ukax kisu apsuñ amtañamawa.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Willjta thayanxa millk'i ch'awañsa kisu utsa jark'aqaña",
              resumen:
                "Sinti thayipanxa wakax juk'amp jach'u muni millk'i jan apaqañataki; kisu utax junt'üñapawa.",
              queMirar: [
                "Wakanakatakix wajsa awina ukhamarak llaphi q'uma uma alwat churañamawa.",
                "Kisu tikachañ utaru thaya wayra jan mantañapataki jist'antañamawa.",
                "Kisunaka q'uma patxaru imañamawa.",
              ],
            }
          : {
              titulo: "Millk'i ch'awañatakisa kisu lurañatakisa suma pachawa",
              resumen:
                "Suma urunakawa q'uma millk'i apsuñataki ukhamarak qhaturu kisu apañataki.",
              queMirar: [
                "Purungunaka, baldenaka wallaqt'ata umampi sapa uru jariñamawa.",
                "Lupin awina wañachañamawa juyphi phaxsinakataki.",
                "Qhatun kisu chanip uñakipañamawa sum aljañataki.",
              ],
            },
        pastos: {
          titulo: "Suma millk'itaki awinampi alphalphampi",
          puntos: [
            "Wajsa awinampi oreatata alphalphampi manq'ata wakax suma lik'ini millk'i kisu lurañataki churi.",
            hayLluvia
              ? "Ñiq'ini pasto jan ukax sinti ch'aran alphalpha janiw churañakiti; waka purak usuchjaspa."
              : "Wajsa awina fardonaka utachata chiqaru imañamawa millk'ix marpacha utjañapataki.",
            "Q'uma uma jariqata umatan sapa uru churañamawa.",
          ],
        },
        salud: {
          titulo: "Waka ñuñu q'uma imaña (SENASA yanapt'a)",
          puntos: [
            "Ch'awañatakix waka ñuñu jariñamawa wañachañamawa, mastitis usu jan mantañapataki.",
            hayFrio
              ? "Kisu lurañ utarux laq'asa thaya wayrasa janiw mantañapakiti."
              : "Purungunaksa kisunaksa ch'iwiru (sombra) imañamawa.",
            "SENASA qullanakampi alikuya (talpha laq'u) qullañamawa; uka laq'ux millk'i apaqi.",
          ],
        },
        cobertizo: {
          titulo: "Ch'awañ chiqa, kisu imaña ukhamarak thakhi",
          puntos: [
            "Ñiq'i uyu chiqampi millk'i ch'awañ q'uma chiqampi jaljañamawa.",
            ctx.cercaRio
              ? "Jawira jak'ankstaxa, jallu urunakan yaqha suma thakhi amtañamawa millk'i jan qhiparañapataki."
              : "Ch'awañ utasa kisu imañ utasa jan jallu ch'aqirini (sin goteras) imañamawa.",
            "Kisunaka q'uma lawa patxaru uchañamawa, janiw uraqiru uchañakiti.",
          ],
        },
      };

    case "becerros":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Waka qallunaka willjta juyphit sum jark'aqam",
              resumen:
                "Waka qallunakax willjta thayampi jank'akiw chhuxu usumpi (neumonía) jan ukax wila kursiyumpi usuntapxi.",
              queMirar: [
                "Waka qallux utachata wajsa uyun ikiskañapawa, wajsa jichhu patxana.",
                "Janiw ch'aran laq'a patxansa ni anqansa arumax jaytañakiti.",
                "Willjtax jurma, uju (tos) jan ukax jan ñuñuña muniri uñakipañamawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Waka qallunakataki ch'aran uraqimpi kursiyumpi jark'aqam",
              resumen:
                "Jallumpi ñiq'impix waka qallun purakap ch'aranchaspa, ukat kursiyu usu apani.",
              queMirar: [
                "Ch'aran jichhu (cama) jank'akiw wajsampi turkañama.",
                "Q'uma umaki churañamawa, janiw qutata ñiq'i uma umatayañakiti.",
                "Jallu jan ukax chhijchhi puripanxa utachata uyuru imañamawa.",
              ],
            }
          : {
              titulo: "Waka qallu jilañapatakix suma pachawa",
              resumen: "Lliju urunakawa waka qallux millk'impi llullu pastompi ch'amañchasiñapataki.",
              queMirar: [
                "Jach'a lupi pachax ch'iwiru (sombra) imañamawa.",
                "Uma baldenaka sapa uru jariñamawa kursiyu jan utjañapataki.",
                "Vitaminanakapsa SENASA qullanakapsa pachan churañamawa.",
              ],
            },
        pastos: {
          titulo: "Waka qallutaki millk'i, awina ukhamarak q'uma uma",
          puntos: [
            hayLluvia
              ? "Janiw sinti ch'aran pasto alwat manq'ayañakiti: purakap punkiyaspa kursiyuyaspa."
              : "Millk'ipamp chikt'ata wajsa llullu awina churañamawa sum jilañapataki.",
            "Waka qallun umapax q'umäñapawa, janiw willjta chhullunkhaya (helada) umäñapakiti.",
            "Manq'apax lawa patxaru wajsa imatäñapawa.",
          ],
        },
        salud: {
          titulo: "Ujuta (neumonía) ukhamarak kursiyut jark'aqaña",
          puntos: [
            hayFrio
              ? "Sinti thayipanxa veterinario yanapt'ampi vitamina (A-D-E) uchañamawa ch'amañchañataki."
              : "Kursiyu uñjasax yaqhachañamawa, q'uma uma churasin veterinarioru jawsayiri.",
            "Aski yurita qallun kururup (ombligo) qullañamawa ukhamarak nayrïr millk'i (calostro) ñuñuyañamawa.",
            "SENASA qullanaka pachan phuqhañamawa.",
          ],
        },
        cobertizo: {
          titulo: "Waka qallutaki wajsa ikïwi ukhamarak uyu",
          puntos: [
            "Kimsa tuqit pirqata k'uchuw wakisi willjta thaya wayra jark'aqañataki.",
            "Wajsa jichhu jan ukax lawa patxa uchañamawa uraq thayat jark'aqañataki.",
            ctx.cercaRio
              ? "Jallu pachanxa janiw jawira jak'aru chinuñakiti."
              : "Uyu muytpach jisk'a uma irpa lurañamawa jallu uma jan mantañapataki.",
          ],
        },
      };

    case "toros":
      return {
        resumenClima: hayLluvia
          ? {
              titulo: "Turillun purakapsa uyu uraqsa sum uñjam",
              resumen:
                "Lik'iyayiri turillux purakat wali amuyañawa; ch'aran pastox jan ukax k'usata manq'ax lik'intañ apaqi.",
              queMirar: [
                "Janiw ch'aran alphalpha churañakiti; wajsa awinampi jichhumpi chharqhuntañamawa.",
                "Manq'añanakap q'uma ukhamarak utachata imañamawa.",
                "Qhatut aski alata turillunakarux samarañ churañamawa.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Aruma thayat uyu jark'aqam turillux jan t'ukhañapataki",
              resumen:
                "Aruma sinti thayipanxa turillux manq'ap junt'uchasiñatakiw tukji, janiw jank'ak lik'intkiti.",
              queMirar: [
                "Thaya wayra mantañ tuqit pirqampi jan ukax mallampi jark'antañamawa.",
                "Sapa uru pachpa tupumpi awinampi manq'apampi churañamawa.",
                "Yaqha markat apanita turillunakax ujuniti jurmaniti uk uñakipañamawa.",
              ],
            }
          : {
              titulo: "Turillu lik'iyañatakisa qhaturu apañatakisa suma pachawa",
              resumen: "Suma pachawa sapa uru manq'ap churañataki ukhamarak aljañ wakichañataki.",
              queMirar: [
                "Sapa uru pachpa horan manq'ampi q'uma umampi churañamawa.",
                "Balanceado manq'asa awinasa wajsa utachata chiqan imañamawa.",
                "Machaq turillunakarux laq'u qullampi vitaminampi qalltañamawa.",
              ],
            },
        pastos: {
          titulo: "Lik'iyañataki awina, chala ukhamarak alphalpha",
          puntos: [
            "Janiw akatjamat manq'ap turkañakiti, nisa ch'aran alphalpha jan wañachasa churañakiti.",
            hayLluvia
              ? "Jallumpix balanceado manq'ax qurañchaspa (hongos); lawa patxaru utachata imañamawa."
              : "Ch'uxña pastox wajsa awinampi chharqhuntatäñapawa purak jan punkiñapataki.",
            "Wajsa awina imañamawa manq'a chani jilxatipan jan pist'añataki.",
          ],
        },
        salud: {
          titulo: "Qhatut alata ukhamarak lik'iyäwi qullaña",
          puntos: [
            "Qhatut machaq turillu alasax mä qawqha uru yaqhachañamawa thakhi qaritäwipat samarañapataki.",
            hayFrio
              ? "Aruma thaya wayrax machaq turillunakaru uju usu apani; utachata uyun imañamawa."
              : "Qalltanxa alikuya (talpha laq'u) qullañamawa manq'ax aychaptaskañapataki.",
            "Purak jank'ak punkipanxa veterinarioru jank'ak jawsayañamawa.",
          ],
        },
        cobertizo: {
          titulo: "Turillu uyu, manq'aña ukhamarak qhatu thakhi",
          puntos: [
            "Utachata manq'añan manq'ayañamawa, janiw ñiq'i uraqit manq'añapakiti.",
            ctx.cercaRio
              ? "Jawira jak'at jayarst'ayañamawa ukhamarak camion mantañ thakhi uñakipañamawa."
              : "Uyu uraqix wajsäñapawa turillux sum samarasin lik'intañapataki.",
            "Janïr qhaturu apasa thakhi uñakipañamawa.",
          ],
        },
      };

    case "ovejas":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Iwija qallunakampi taykanakampi juyphit jark'aqam",
              resumen:
                "Willjta juyphimpi chhijchhimpix jisk'a iwija qallunakaru ukhamarak wallq'i iwijanakaruw nayraqat usuchji.",
              queMirar: [
                "Janïr inti jalantkipan taykanakampi qallunakampi utachata uyuru llawintañamawa.",
                "Willjta juyphi pasto patxarux janiw sinti alwat anaksuñakiti.",
                "Juyphi urunakatakix wajsa awina imatäñapawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Iwija sillunaka ñiq'it jark'aqam ukhamarak qutata umat jayarst'ayam",
              resumen:
                "Ñiq'i uyux iwija kayu sillunaka llamp'uchaspa usuchjaspa (cojera), qutata umasti alikuya laq'u apani.",
              queMirar: [
                "Ikiñ uyut ñiq'i apsuñamawa jan ukax wajsa chiqaru turkañamawa.",
                "Janiw qutata bofedal uman sapüru awatiñakiti.",
                "Walja jallu urunaka qhipatxa kayupsa kursiyupsa uñakipañamawa.",
              ],
            }
          : {
              titulo: "Iwija awatiñatakisa awina wañachañatakisa suma pachawa",
              resumen: "Lliju pachawa pampan awatiñataki ukhamarak jach'u imañataki.",
              queMirar: [
                "Juyphi pachatakix awina k'uthanuqasin wajsa imañamawa.",
                "Uyu pirqanaka, utachata tichu ukhamarak umatanaka askichañamawa.",
                "SENASA qullañ pacha phuqhañamawa.",
              ],
            },
        pastos: {
          titulo: "Pampa pasto, wajsa awina ukhamarak purak uñjaña",
          puntos: [
            hayFrio
              ? "Juyphix pampa pasto nak'ayi; uyun wajsa awina churañamawa taykanakax millk'iniñapataki."
              : "Jallu qalltanxa janiw sinti llullu pasto akatjamat walja manq'ayañakiti.",
            "Qutata umanxa alikuya ch'uruw (caracol) jakasi; awatiñ chiqanaka turkañamawa.",
            "Awina fardonaka qala jan ukax lawa patxaru imañamawa.",
          ],
        },
        salud: {
          titulo: "Iwijampi qallumpi k'umar imaña (SENASA)",
          puntos: [
            hayFrio
              ? "Juyphimpi chhijchhimpix iwija qalluru uju ukhamarak kursiyu apani; vitamina (A-D-E) uchañamawa."
              : "Ch'aran pachanxa kayu sillunaka ukhamarak qarachi / lap'a uñakipañamawa.",
            "SENASA vaksinanakampi (enterotoxemia, carbunco) tama jark'aqañamawa.",
            "Tamat qhipariri iwija uñjasax jank'akiw uñakipañama.",
          ],
        },
        cobertizo: {
          titulo: "Iwija uyu, utachata jark'aqäwi ukhamarak awatiñ thakhi",
          puntos: [
            "Thaya wayra tuqit pirqata ukhamarak utachata uyux iwija qallunaka jiwañat sum qhispiyi.",
            ctx.cercaRio
              ? "Qullun jallukipanxa janiw jach'a q'awanaka khurkhuñakiti."
              : "Ikiñ uyu muytpach uma irpa lurañamawa wajsa imañataki.",
            "Aski wawachata taykanakatakix wajsa jichhuni k'uchu wakichañamawa.",
          ],
        },
      };

    case "alpacas":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Sunin jach'a juyphi: allpachu qallunaka jark'aqam",
              resumen:
                "Suni pata chiqanxa juyphimpi khunumpix pasto nak'ayi ukhamarak aski yurita allpachu qallunakaruw thayjayaraki.",
              queMirar: [
                "Arumax allpachu qallunakampi taykanakampi utachata uyuru imañamawa.",
                "Khunu jan ukax jach'a juyphi puripatakix wajsa awina wakichañamawa.",
                "Pasto pist'ipanxa uywanakan lakapsa kayupsa uñakipañamawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Ikiñ uyu wajsa imam ukhamarak bofedal turkam",
              resumen:
                "Sapa uru jallukipanxa ñiq'i ikiñ uyux kursiyu ukhamarak qarachi (sarna) usu sartayi.",
              queMirar: [
                "Janiw ñiq'i patxan ikiyañakiti; pata wajsa chiqaru ikiñ uyu uchañamawa.",
                "Bofedal awatiñ chiqanaka turkañamawa laq'unaka jan waljaptañapataki.",
                "Jayp'u chhijchhi qhipatxa allpachu qallunaka sum uñakipañamawa.",
              ],
            }
          : {
              titulo: "Bofedalansa suninsa awatiñatakix suma pachawa",
              resumen: "Lliju urunakawa allpachu awatiñataki, t'arwa uñakipañataki ukhamarak awina imañataki.",
              queMirar: [
                "Thaya phaxsinakatakix wajsa awina utachata chiqan imañamawa.",
                "Qarachi (sarna) jan ukax lap'a uñakipasin qullañamawa.",
                "Utachata uyusa umatanakasa q'uma imañamawa.",
              ],
            },
        pastos: {
          titulo: "Bofedalanaka, jichhu ukhamarak imata awina",
          puntos: [
            hayFrio
              ? "Juyphi jan ukax khunu pasto tapxatipanxa imata wajsa awinampi yanapt'añamawa."
              : "Bofedal chiqanaka turkañamawa pasto sum kuttañapataki.",
            "Ikiñ uyu jak'an qutata q'añu uma janiw umatayañakiti.",
            "Wajsa awinax tichu manqhan lawa patxaru imatäñapawa.",
          ],
        },
        salud: {
          titulo: "Allpachu qallu uñjaña ukhamarak SENASA qulla",
          puntos: [
            hayFrio
              ? "Jisk'a qallunakax utachata abrigo ukhamarak vitamina (A-D-E) munapxi neumonía ukhamarak kursiyut qhispiñataki."
              : "Ch'aran pachanxa kayun jiñchun qarachi uñakipañamawa ukhamarak qallunakan kursiyu (enterotoxemia) jark'aqañamawa.",
            "SENASA qullañ pachanaka phuqhañamawa.",
            "Taykanakan wawachañ chiqapax wajsa q'umäñapawa.",
          ],
        },
        cobertizo: {
          titulo: "Suni chiqan utachata uyu ukhamarak ikiñanaka",
          puntos: [
            "Utachata uyux inti jalsu tuqiru uñtata wajsa qullu k'uchun utjañapawa.",
            ctx.cercaRio
              ? "Qullu patan jallukipanxa janiw q'awa jak'an tama jaytañakiti."
              : "Ikiñ uyu muytpach uma irpa lurañamawa.",
            "Qalluni taykanakatakix yaqha wajsa utachata k'uchu jaljañamawa.",
          ],
        },
      };

    case "chanchos":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Jisk'a khuchi qallunaka aruma thayat jark'aqam",
              resumen:
                "Khuchi qallunakax ch'aran uyun aruma thayampi jank'akiw thayjasipxi usuntapxi.",
              queMirar: [
                "Khuchi qallunakan k'uchuparu wajsa jichhu uchañamawa.",
                "Thaya wayra mantañ p'iyanaka jist'antañamawa.",
                "Q'uma umampi wajsa manq'ampi churañamawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Khuchi uyu q'uma ukhamarak jan qutata umani imam",
              resumen:
                "Jallumpix ñiq'ix khuchi wanumpi chharqhusin kursiyu usu sartayi.",
              queMirar: [
                "Tichumpi uma irpampi askichañamawa jallu jan uyuru mantañapataki.",
                "Tunqu, afrecho jan ukax balanceado manq'a lawa patxaru imañamawa.",
                "Uyu pichañamawa; kursiyuni khuchirux yaqhachañamawa.",
              ],
            }
          : {
              titulo: "Khuchi lik'iyañatakisa uyu q'umachañatakisa suma pachawa",
              resumen: "Suma urunakawa khuchi uyu q'uma imañataki.",
              queMirar: [
                "Manq'añanaksa umatanaksa sapa uru jariñamawa.",
                "Lupi urunakanxa ch'uch'u q'uma uma utjayaskañamawa.",
                "SENASA peste porcina vaksina phuqhañamawa.",
              ],
            },
        pastos: {
          titulo: "Wajsa manq'a, tunqu ukhamarak q'uma uma",
          puntos: [
            hayLluvia
              ? "Tunqusa afrechosa lawa patxaru sum imatäñapawa; qurata (moho) manq'ax khuchiru usunti."
              : "Phayañ utat jilt'a manq'ax q'umäñapawa, janiw ñusata manq'a churañakiti.",
            "Khuchix sapa uru jariqata umatan q'uma uma muni.",
            "Manq'ap pachan imañamawa lik'iyäwi jan sayt'añapataki.",
          ],
        },
        salud: {
          titulo: "Khuchi k'umar imaña (SENASA)",
          puntos: [
            "SENASA peste porcina clásica vaksina phuqhañamawa uywam jark'aqañataki.",
            hayFrio
              ? "Thaya wayrampi ch'aran uraqimpix khuchi qallunakaru uju ukhamarak kursiyu apani."
              : "Laq'u ukhamarak qarachi qullañamawa pirqaru jasq'isipxipanxa.",
            "Qhatut machaq khuchi alasax pä simana yaqhachañamawa.",
          ],
        },
        cobertizo: {
          titulo: "Khuchi uyu, tichu ukhamarak uma mistuña",
          puntos: [
            "Uyu uraqix anqäxaru tumpa saraqirïñapawa uma jan qutañapataki.",
            ctx.cercaRio
              ? "Janiw jawira jak'aru uyu lurañakiti nisa jawiraru q'añu jaquñakiti."
              : "Chikat uyux utachatäñapawa lupitsa jallutsa jark'aqañataki.",
            "Thaya wayra purir tuqit pirqampi jark'antañamawa.",
          ],
        },
      };

    case "cuyes":
      return {
        resumenClima: hayLluvia
          ? {
              titulo: "Wank'unakataki: ch'aran alphalphatsa ch'aran ikiñatsa amuyam",
              resumen:
                "Jallumpi ch'aran alphalpha manq'ayasax wank'un purakapax punkiwa jank'akiw jiwaspa.",
              queMirar: [
                "Alphalphas pastos tichu manqhan wañachañamawa (orear) janïr churasina.",
                "Ch'aran jichhu jank'ak turkañamawa, kalamina ch'aqirinaksa askichañamawa.",
                "Khuchhuta pasto janiw montonaru uchañakiti, junt'uptaspa.",
              ],
            }
          : hayFrio
          ? {
              titulo: "Wank'u utaru thaya wayra jan mantañapataki jist'antam",
              resumen:
                "Wank'u qallunakax willjta thaya wayrampi jurma ukhamarak neumonía usumpi jank'akiw usuntapxi.",
              queMirar: [
                "Arumax ventana cortinanaka jist'antañamawa, lupin jist'arañataki.",
                "Qalluni taykanakan uyuparu wajsa jichhu uchañamawa.",
                "Punktanaksa tichusa jan p'iyani uñakipañamawa.",
              ],
            }
          : {
              titulo: "Wank'u uta q'umachañatakisa wayrayañatakisa suma pachawa",
              resumen: "Suma urunakawa wank'u pozanaka pichañataki ukhamarak alphalpha wañachañataki.",
              queMirar: [
                "Lupi horasan ventana jist'arañamawa thujsa sama mistuñapataki.",
                "Wajsa manq'a churasax q'uma uma uchañamawa.",
                "Jach'anakampi qallunakampi jaljañamawa jan nuwasiñapataki.",
              ],
            },
        pastos: {
          titulo: "Wank'utaki oreatata alphalpha ukhamarak wajsa manq'a",
          puntos: [
            hayLluvia
              ? " Wakiskir kamachi: JANIPUNIW jallumpi ch'aran alphalpha ukhamak churañakiti; tichu manqhan wañt'ayañamawa."
              : "Khuchhuta alphalpha janiw jist'antata kustalaru imañakiti, junt'uptasin wank'uru usuchjaspa.",
            "Afrecho kustalanaka lawa patxaru uchañamawa.",
            "Pastox rejillaru uchañamawa jan takxatañapataki.",
          ],
        },
        salud: {
          titulo: "Wank'u pozanakan k'umar imaña",
          puntos: [
            hayFrio
              ? "Wank'u achhijuñ (estornudo) ist'asax aruma p'iyanaka jist'antañamawa."
              : "Lap'a jan ukax qarachi jan utjañapatakix ch'usa pozanaka q'umachañamawa.",
            "Usuta jan ukax kursiyuni wank'u jank'akiw yaqhachañama.",
            "Anusa phisisa achakusa janiw wank'u utaru mantañapakiti.",
          ],
        },
        cobertizo: {
          titulo: "Wank'u uta, cortinanaka ukhamarak uma irpa",
          puntos: [
            "Malla ventananakarux cortina uchañamawa arumampi jallumpi jist'antañataki.",
            ctx.cercaRio
              ? "Jawira jak'ankstaxa pata wajsa chiqaru wank'u uta sayt'ayañamawa."
              : "Wank'u uta muytpach uma irpa q'umachañamawa.",
            "Suma qhanani ukampis jan chiqa thaya wayrani imañamawa.",
          ],
        },
      };

    case "aves":
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Wallpa uta willjta thayatsa jurma usutsa jark'aqam",
              resumen:
                "Willjta thayax k'awnachäwi apaqi ukhamarak wallpanakaru chiwchinakaru jurma (moquillo) usu apani.",
              queMirar: [
                "Arumax cortina jist'antañamawa patxat jisk'a samañ jaytasa.",
                "Wajsa jichhu jan ukax viruta uchañamawa.",
                "Sapa alwa umatanaka jarisin q'uma uma churañamawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Wallpa uyu wajsa imam",
              resumen: "Ch'aran uraqix kursiyu usu sartayi wallpanakana.",
              queMirar: [
                "Punka jak'an ch'aran jichhu turkañamawa.",
                "Tunqusa balanceadosa lawa patxaru tapata imañamawa.",
                "Anqa pation qutata uma chhaqtayañamawa.",
              ],
            }
          : {
              titulo: "Wallpa uywañatakisa k'awnachañatakisa suma pachawa",
              resumen: "Lliju pachawa wallpa uta q'uma imañataki.",
              queMirar: [
                "Lupi pachax wallpa uta wayrayañamawa.",
                "Sapa uru q'uma uma churañamawa.",
                "SENASA Newcastle vaksina uñakipañamawa.",
              ],
            },
        pastos: {
          titulo: "Tunqu, balanceado ukhamarak q'uma uma",
          puntos: [
            hayLluvia
              ? "Ch'aran tunqux qurañchaspa (hongos); wajsa patxaru imañamawa."
              : "Q'uma manq'añanakan pachpa horan manq'ayañamawa.",
            "Q'añu umax kursiyu apani: sapa uru umatanaka jariñamawa.",
            "Janiw qutata uma jak'an pasto manq'ayañakiti.",
          ],
        },
        salud: {
          titulo: "Moquillo usut jark'aqaña ukhamarak SENASA vaksina",
          puntos: [
            "Newcastle vaksina (SENASA) phuqhañamawa.",
            hayFrio
              ? "Chhuxu jan ukax punkita nayra uñjasax usuta wallpa yaqhachañamawa."
              : "K'awnachañ chiqanakan lap'a q'umachañamawa.",
            "Qhatut alata machaq wallpanaka nayraqat yaqhachañamawa.",
          ],
        },
        cobertizo: {
          titulo: "Wallpa uta, k'awnachaña ukhamarak uma irpa",
          puntos: [
            "Jan ch'aqirini tichu ukhamarak wayra jark'aqir cortina uchañamawa.",
            ctx.cercaRio
              ? "Jawira jilxatäwit jaya pata chiqaru uchañamawa."
              : "Wallpa uta muytpach uma irpa lurañamawa.",
            "Patxa lawanak (perchas) uchañamawa jan thaya uraqin ikiñapataki.",
          ],
        },
      };

    case "vacas":
    default:
      return {
        resumenClima: hayFrio
          ? {
              titulo: "Willjta thayanxa millk'imsa wajsa awinamsa sum uñjam",
              resumen:
                "Aruma juyphipanxa wakax junt'uchasiñatakiw ch'amap tukji; jach'usa q'uma umasa pist'ipanxa millk'ix apaqaspa.",
              queMirar: [
                "Wajsa awina fardonaka tichu manqhan imañamawa jan sinti qullqi tukjañataki.",
                "Janïr ch'awasa alwax q'uma uma (jan chhullunkhaya) churañamawa.",
                "Utachata uyun thaya wayra mantañ p'iyanaka jist'antañamawa.",
              ],
            }
          : hayLluvia
          ? {
              titulo: "Waka ikiñ uyusa ch'aran pastosa sum uñjam",
              resumen:
                "Jallumpix waka ikiñax ñiq'iptiwa, sinti ch'aran alphalphasti waka purak punkiyaspa.",
              queMirar: [
                "Ikiñ uyut ñiq'i apsuñamawa ukhamarak uma irpa jist'arañamawa.",
                "Alwat sinti ch'aran alphalpha janiw ukhamak churañakiti; wajsa awinampi chharqhuntañamawa.",
                "Millk'i purungunaksa wajsa awinamsa lawa patxaru imañamawa.",
              ],
            }
          : {
              titulo: "Millk'i ch'awañatakisa awina imañatakisa suma pachawa",
              resumen:
                "Lliju simanawa awina pastompi alphalphampi uñjañataki ukhamarak waka uyu askichañataki.",
              queMirar: [
                "Lupi urunakan awina k'uthanuqasin wañachañamawa imañataki.",
                "Umatanaksa manq'añanaksa q'uma imañamawa.",
                "SENASA vaksinanakampi laq'u qullanakampi phuqhañamawa.",
              ],
            },
        pastos: {
          titulo: "Wakanakamataki awina, alphalpha ukhamarak pasto",
          puntos: [
            hayLluvia
              ? "Jallumpi ch'aran alphalpha alwat manq'ayasax waka purak punkiyaspa (timpanismo). Tumpa wañt'ayañamawa jan ukax wajsa jichhumpi chharqhuntañamawa."
              : "Lupin awina wañachañamawa juyphi phaxsinakan manq'ax jan pist'añapataki.",
            hayLluvia
              ? "Qutata umani bofedalanakan janiw awatiñakiti: ukan alikuya (talpha laq'u) jakasi, wakan k'iwchap usuchjiri."
              : "Wajsa awinax patxa wajsa chiqaru imatäñapawa.",
            "Manq'a fardonaka uñakipañamawa: ch'aranchasisax qurañchiwa millk'i apaqi.",
          ],
        },
        salud: {
          titulo: "Wakanakaman k'umar jakäwipa (SENASA yanapt'a)",
          puntos: [
            hayLluvia
              ? "Uyun ñiq'i utjipanxa janïr ch'awasa waka ñuñunaka q'uma jariñamawa mastitis jan mantañapataki."
              : "Llullu pasto turkakipanxa purakap uñch'ukiñamawa ukhamarak vitamina yanapt'añamawa.",
            "SENASA vaksinanakampi (carbunco / ch'iyara chara) pachan jark'aqañamawa.",
            "Waka llakita, calenturani jan ukax jan manq'añ muniri uñjasax veterinarioru jank'ak jawsayañamawa.",
          ],
        },
        cobertizo: {
          titulo: "Utachata uyu, ikiñ chiqa ukhamarak chinuña",
          puntos: [
            ctx.cercaRio
              ? "Jawira jak'ankstaxa, qullun jallukipanxa janipuniw jawira lakaru waka chinuta jaytañakiti."
              : "Yapuru chinuta wakanakatakix jach'a jallutsa chhijchhitsa utachata chiqa wakichañamawa.",
            "Utachata uyu tichu askichañamawa willjta thaya wayra jan mantañapataki.",
            "Uyu muytpach jisk'a uma irpa lurañamawa jallu umax anqäxaru sarañapataki.",
          ],
        },
      };
  }
}

/**
 * Recomendación dinámica de temperatura en aimara puneño (modal de frío y heladas).
 */
export function getConsejoTemperaturaAimara(params: {
  actividad: "AGRICOLA" | "PECUARIO" | "PYME";
  heladaFuerte: boolean;
  nocheFria: boolean;
  hayCalorDia: boolean;
  max7d: number | null;
  nombreProdAimara: string;
  nombreAnimalAimara: string;
}): string {
  const { actividad, heladaFuerte, nocheFria, hayCalorDia, max7d, nombreProdAimara, nombreAnimalAimara } = params;
  if (actividad === "PECUARIO") {
    if (heladaFuerte) {
      return `Willjta jach'a juyphitxa ${nombreAnimalAimara} qallunaka utachata wajsa uyun jark'aqam, janiw juyphi pastoru alwat anaksütati.`;
    }
    if (nocheFria) {
      return `Aruma thayataki (${nombreAnimalAimara}): uyun wajsa jichhu ikïwi wakicham ukhamarak alwax jan chhullunkhaya uma churam.`;
    }
    if (hayCalorDia && max7d !== null) {
      return `Uru lupitaki (${Math.round(max7d)} °C · ${nombreAnimalAimara}): chika urux ch'iwi (sombra) ukhamarak q'uma ch'uch'u uma utjayam.`;
    }
    return `Suma lliju pacha (${nombreAnimalAimara}): janiw jach'a juyphix utjkiti, urux awatiñataki wali askiwa.`;
  }

  if (actividad === "AGRICOLA") {
    if (heladaFuerte) {
      return `Willjta jach'a juyphitxa ${nombreProdAimara} yapuman llullu laphinaka jark'aqam ukhamarak saphiru laq'a allkatam (aporque).`;
    }
    if (nocheFria) {
      return `Aruma thayataki (${nombreProdAimara}): alwax laphinaka uñakipam ukhamarak laphi ch'amañchir wanumpi yanapt'am.`;
    }
    if (hayCalorDia && max7d !== null) {
      return `Uru lupitaki (${Math.round(max7d)} °C · ${nombreProdAimara}): alwat jan ukax jayp'u qarpam uraqix jan wañsuñapataki.`;
    }
    return `Suma lliju pacha (${nombreProdAimara}): janiw aruma juyphix utjkiti, uru lupimpix yapumax sum jilani.`;
  }

  // PYME / Qhatu
  if (heladaFuerte) {
    return "Uma cañeríanaka jark'aqam, thayat usuchjasir aljañanak imxatam ukhamarak willjtax junt'u isimpi mistum.";
  }
  if (nocheFria) {
    return "Willjta thayataki junt'u isi wakichasim ukhamarak aljañ utam wajsa imam.";
  }
  if (hayCalorDia && max7d !== null) {
    return `Uru jach'a lupi (${Math.round(max7d)} °C): aljañanakam ch'iwin imam ukhamarak qhatu utam wayrayam.`;
  }
  return "Urusa arumasa suma lliju pachawa qhatuman jan llakisis irnaqañamataki.";
}

/**
 * Detalle dinámico en aimara para el modal de Plagas y hojas (cultivos / negocio).
 */
export function getPlagasAimara(ctx: {
  lluviaFuerte: boolean;
  lluviaModerada: boolean;
  heladaFuerte: boolean;
}): string {
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return "Walja jallumpi ch'aran uraqimpix yapu laphinakan ch'iyara ch'ixinaka ('rancha' / qura usu) jank'akiw sartaspa, saphipsa ñusayaspa.";
  }
  if (ctx.heladaFuerte) {
    return "Willjta juyphimpi uru lupimpix llullu laphinaka nak'ayaspa ch'amap apaqaspa; ukat laq'unakax jasakiw mantaspa.";
  }
  return "Ch'aran pachat lupiru turkakipanxa laphi manqhan laq'unaka jan ukax ch'iyara ch'ixinaka uñstaspa.";
}

/**
 * Detalle dinámico en aimara para el modal de Salud familiar (Wila masin k'umar jakäwipa).
 */
export function getSaludFamiliarAimara(ctx: {
  lluviaFuerte: boolean;
  lluviaModerada: boolean;
  heladaFuerte: boolean;
  nocheFria: boolean;
}): string {
  if (ctx.heladaFuerte || ctx.nocheFria) {
    return "Willjta thayampi juyphimpix wawanakarusa chuymaninakarusa uju (tos) ukhamarak jurma usu jank'akiw katuyaspa. Alwat mistusax sum junt'uchasipxam.";
  }
  if (ctx.lluviaFuerte || ctx.lluviaModerada) {
    return "Jallu urunakanxa ch'aran isimpi kayumpi sarnaqañax thayjayasiñ apani. Utan junt'u uma wallaqt'ata umt'apxam.";
  }
  return "Uru lupimpi aruma thayampix amuyasiñawa: wawanakarusa awkip taykaparusa junt'u isimpi jark'aqapxam.";
}
