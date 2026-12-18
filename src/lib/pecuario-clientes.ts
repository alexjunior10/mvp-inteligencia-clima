export type CrianzaPecuariaId =
  | "vacas_leche"
  | "engorde_toros"
  | "ovinos_alpacas"
  | "animales_menores";

export interface ContextoClimaPecuario {
  lluviaFuerte: boolean;
  lluviaModerada: boolean;
  helada: boolean;
  frio: boolean;
  cercaRio: boolean;
}

export interface CrianzaPecuariaItem {
  id: CrianzaPecuariaId;
  nombre: string;
  subtitulo: string;
  imagen: string;
  getResumenClima: (ctx: ContextoClimaPecuario) => {
    titulo: string;
    resumen: string;
    queMirar: string[];
  };
  getDetallePastos: (ctx: ContextoClimaPecuario) => {
    titulo: string;
    puntos: string[];
  };
  getDetalleSalud: (ctx: ContextoClimaPecuario) => {
    titulo: string;
    puntos: string[];
  };
  getDetalleCobertizo: (ctx: ContextoClimaPecuario) => {
    titulo: string;
    puntos: string[];
  };
}

export const CRIANZAS_PECUARIAS_CATALOG: CrianzaPecuariaItem[] = [
  {
    id: "vacas_leche",
    nombre: "Vacas lecheras y crías",
    subtitulo: "Leche, terneros y avena",
    imagen: "/images/clientes/pecuario-vacas.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Protege tus terneros y tu avena del frío",
          resumen:
            "Con noches frías o heladas, los terneros sienten rápido el frío y la vaca puede bajar su leche si le falta forraje o agua limpia.",
          queMirar: [
            "Guarda a los terneros bajo techo seco y sin viento en la noche.",
            "Ten fardos de avena o heno guardados bajo techo para no gastar de más en balanceado.",
            "Da agua limpia en la mañana (no helada) antes del ordeño.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida el piso del corral y el pasto mojado",
          resumen:
            "Con las lluvias hay riesgo de barro donde duermen las vacas y de pastos muy mojados que hinchan la panza.",
          queMirar: [
            "Saca el barro del echadero y abre zanjas para que no se empoce el agua.",
            "No des alfalfa mojada muy temprano; mézclala con paja o avena seca.",
            "Guarda los porongos y tu avena seca sobre maderas o tarimas.",
          ],
        };
      }
      return {
        titulo: "Buen clima para ordeño y guardar forraje",
        resumen:
          "Semana tranquila para cuidar tus pastos de avena o alfalfa y avanzar con mejoras en tu cobertizo o bebederos.",
        queMirar: [
          "Aprovecha los días secos para cortar y secar avena o heno de reserva.",
          "Revisa que los bebederos y comederos estén limpios y firmes.",
          "Mantén al día la desparasitación y vacunas de campaña (SENASA).",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Pastos, avena y alfalfa para tus vacas",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Alfalfa o trébol mojado por lluvia o rocío a las 5 a.m. puede hinchar la panza (timpanismo). Déjala orear un poco o mézclala con heno o paja seca."
          : "Aprovecha el sol para cortar y secar tu avena forrajera o alfalfa (heno/ensilado) y asegurar comida sin pagar de más en balanceado.",
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Evita pastorear en bofedales o acequias con agua estancada: ahí vive el caracol de la alicuya (Fasciola), que daña el hígado del ganado."
          : "Si ya viene la época seca o de heladas, reserva parte de tu avena en lugar seco y elevado para que no le entre humedad.",
        "Revisa tus fardos o sacos de alimento: si se mojan crean hongos y enferman a la vaca.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Salud de tus vacas y terneros (guía SENASA)",
      puntos: [
        ctx.helada || ctx.frio
          ? "Los terneros son los más delicados con el frío: el viento helado y el piso húmedo causan neumonía. Dales cama seca de paja y abrigo nocturno."
          : "Con cambios de clima o pasto tierno nuevo, vigila diarreas en terneros y aplica vitaminas A-D-E según recomendación veterinaria.",
        "Cumple con las vacunas preventivas de SENASA (como carbunco / pierna negra), sobre todo antes de lluvias fuertes o cambios de pasto.",
        "Si notas a una vaca triste, con fiebre o que dejó de comer, consulta rápido al veterinario zonal antes de que baje su producción de leche.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Tu cobertizo, corral y punto fijo",
      puntos: [
        ctx.cercaRio
          ? "Tu zona está cerca de un río o quebrada: nunca dejes ganado amarrado (punto fijo) en la orilla cuando llueve en las alturas."
          : "Si tienes ganado en punto fijo en chacra, ten un espacio techado listo para mover a las crías cuando caiga lluvia, granizo o helada.",
        "Revisa el techo del cobertizo y tapa huecos por donde entre corriente de aire frío en la madrugada.",
        "Haz una zanja pequeña alrededor del corral para que el agua de lluvia corra afuera y no haga barro.",
      ],
    }),
  },
  {
    id: "engorde_toros",
    nombre: "Engorde de toros",
    subtitulo: "Compra en feria y engorde",
    imagen: "/images/clientes/pecuario-toros.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida la panza del toro y el piso del corral",
          resumen:
            "Los toros de engorde son delicados del estómago; el pasto muy mojado o el alimento húmedo los atrasa en peso.",
          queMirar: [
            "No des alfalfa húmeda ni chala recalentada; mezcla siempre con fibra seca.",
            "Mantén comederos limpios y techo sobre el alimento balanceado y núcleos.",
            "Si trajiste toros de feria hace poco, dales descanso y vigílalos por el cambio de clima.",
          ],
        };
      }
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Abriga el corral para que no pierdan peso",
          resumen:
            "Cuando hace mucho frío de noche, el toro gasta su comida en calentarse en vez de ganar kilos.",
          queMirar: [
            "Corta el viento frío en el corral con muro, malla o cobertizo.",
            "Asegura ración pareja de chala, avena o núcleo sin cambios bruscos de receta.",
            "Revisa si los toros recién comprados de otra zona tienen moco o tos.",
          ],
        };
      }
      return {
        titulo: "Buen clima para ganar peso y planificar venta",
        resumen:
          "Clima favorable para mantener la ración diaria de engorde y cuidar la salida hacia la feria o comprador.",
        queMirar: [
          "Mantén horario fijo de comida y agua limpia todo el día.",
          "Guarda tus núcleos, gallinaza y chala en lugar seco y ventilado.",
          "Dosifica y vitamina al ingresar nuevas cabezas al corral.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Chala, alfalfa y comida para engorde",
      puntos: [
        "Los toros de engorde son muy delicados del estómago: nunca cambies de golpe su receta ni des alfalfa fresca mojada sin orearla antes.",
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Con humedad, la gallinaza, núcleos o chala picada se fermentan o honguean rápido. Guárdalos bajo techo y sobre tarima."
          : "Mezcla bien el pasto verde con paja o heno seco para evitar empaste (panza hinchada) y aprovechar mejor el alimento.",
        "Calcula tu reserva de chala o avena para no quedarte corto a mitad del engorde si sube el precio del alimento.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Salud al comprar en feria y durante el engorde",
      puntos: [
        "Si compraste toros en feria (ej. de otra altura o clima), sepáralos unos días al llegar: el viaje y cambio de clima bajan sus defensas.",
        ctx.frio || ctx.helada
          ? "El frío fuerte con corriente de aire favorece tos y neumonía en toros recién llegados; protégelos del viento nocturno."
          : "Desparasita contra alicuya y parásitos internos al inicio del engorde para que toda la comida se convierta en peso.",
        "Ante hinchazón rápida de panza, diarrea fuerte o fiebre, llama al veterinario zonal de inmediato.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Corral, comederos y salida a feria",
      puntos: [
        "Evita que el toro coma del suelo con barro: un comedero firme y techado evita desperdicio de comida y enfermedades.",
        ctx.cercaRio
          ? "Mantén el corral alejado de la orilla de ríos o quebradas y asegura una ruta seca para el camión comprador."
          : "Asegura buen drenaje en el piso del establo para que el toro descanse seco y gane kilos más rápido.",
        "Revisa el estado de la vía antes de coordinar el flete hacia la feria o camal.",
      ],
    }),
  },
  {
    id: "ovinos_alpacas",
    nombre: "Ovinos y alpacas",
    subtitulo: "Pastoreo, crías y bofedales",
    imagen: "/images/clientes/pecuario-ovinos.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Alerta por frío y heladas para tus crías",
          resumen:
            "Las madrugadas heladas y granizadas golpean primero a las crías pequeñas y madres gestantes en la puna.",
          queMirar: [
            "Encierra a las madres con cría pequeña bajo cobertizo antes del atardecer.",
            "No saques a pastar muy temprano cuando el pasto sigue escarchado.",
            "Ten heno de avena guardado para los días de helada o nevada.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida pezuñas del barro y evita charcos",
          resumen:
            "Mucho barro en el corral ablanda las pezuñas (cojera) y los charcos traen parásitos como la alicuya.",
          queMirar: [
            "Rota el lugar donde duermen o limpia el barro del corral.",
            "Evita que pasten todo el día en zonas inundadas o bofedales estancados.",
            "Revisa pezuñas y signos de diarrea tras varios días de lluvia.",
          ],
        };
      }
      return {
        titulo: "Buen tiempo para pastoreo y reserva de avena",
        resumen:
          "Clima favorable para pastoreo normal y para revisar tu majada y reservas de forraje.",
        queMirar: [
          "Seca y guarda avena forrajera para la temporada de heladas.",
          "Revisa cercos, techo del cobertizo y limpieza de bebederos.",
          "Planifica dosificación antiparasitaria y vitaminas según calendario SENASA.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Pastos naturales, bofedales y avena",
      puntos: [
        ctx.helada || ctx.frio
          ? "Con helada el pasto natural se quema y pierde alimento; suelta heno de avena en el corral para que las madres mantengan leche."
          : "Evita que coman pasto tierno en exceso de golpe después de las primeras lluvias (riesgo de enterotoxemia en crías).",
        "En bofedales o acequias con mucha agua estancada vive el caracol de la alicuya; rota las zonas de pastoreo.",
        "Guarda fardos de avena sobre piedras o maderas para que la humedad del suelo no los malogre.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Protección de crías y sanidad (guía SENASA)",
      puntos: [
        ctx.helada || ctx.frio
          ? "Frente a heladas y granizadas, las crías sufren de neumonía y diarrea. Aplica vitaminas (A-D-E) y resguárdalas del viento."
          : "Con mucha humedad revisa patas y pezuñas para evitar cojeras (pedera) y controla piojos o sarna.",
        "Cumple las campañas de SENASA contra enterotoxemia y carbunco en la majada.",
        "Si una cría amanece decaída o sin querer mamar, abrígala rápido y consulta al técnico veterinario.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Cobertizo, majada y ruta de pastoreo",
      puntos: [
        "Un cobertizo techado y cerrado del lado donde sopla el viento reduce mucho la muerte de crías en noches de helada.",
        ctx.cercaRio
          ? "Con lluvias en las partes altas, cuida que la majada no cruce quebradas crecidas."
          : "Abre una zanja alrededor del dormitorio para desviar el agua de lluvia y mantener el piso seco.",
        "Deja una parte del corral con paja seca para las madres recién paridas.",
      ],
    }),
  },
  {
    id: "animales_menores",
    nombre: "Cuyes, aves o porcinos",
    subtitulo: "Galpón, humedad y abrigo",
    imagen: "/images/clientes/pecuario-menores.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Mantén seco el galpón y cuida la alfalfa",
          resumen:
            "En cuyes, aves y chanchos, la humedad en la cama y el pasto mojado traen diarreas y hongos rápido.",
          queMirar: [
            "Revisa goteras en calaminas y cambia rápido la cama húmeda.",
            "Orea la alfalfa o pasto verde bajo techo antes de dárselo a los cuyes.",
            "Tapa costados por donde entre lluvia con viento.",
          ],
        };
      }
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Evita corrientes de aire frío en el galpón",
          resumen:
            "Las crías de cuy, pollitos y lechones pierden calor rápido de madrugada si entra viento por las rendijas.",
          queMirar: [
            "Cierra ventanas o cortinas en la noche sin encerrar la ventilación de día.",
            "Pon cama seca limpia para las crías recién nacidas.",
            "Cuida que el agua de beber esté limpia y sin suciedad.",
          ],
        };
      }
      return {
        titulo: "Buen clima para limpieza y engorde en galpón",
        resumen:
          "Semana tranquila para ventilar el galpón, limpiar pozas o corrales y asegurar forraje fresco.",
        queMirar: [
          "Ventila el galpón durante las horas de sol para evitar malos olores.",
          "Guarda alimento balanceado o maíz en lugar seco y elevado.",
          "Mantén agua limpia y separada de la comida.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Alfalfa, chala y alimento seco en galpón",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Nunca des alfalfa mojada o caliente a los cuyes: les produce hinchazón y diarrea. Déjala orear bajo techo."
          : "Corta tu alfalfa o pasto temprano y guárdalo en lugar fresco sin amontonarlo para que no se caliente.",
        "Sube los sacos de afrecho, maíz o balanceado sobre maderas o tarimas para que no absorban humedad del piso.",
        "Lava comederos y bebederos con frecuencia para evitar hongos.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Cuidado sanitario en galpón y corrales",
      puntos: [
        ctx.helada || ctx.frio
          ? "Las corrientes de aire frío en la madrugada causan moquillo y neumonía en cuyes, aves y lechones."
          : "Si el piso está húmedo o sucio aparecen diarreas, ácaros y hongos; mantén la cama seca.",
        "Separa de inmediato a cualquier animal decaído o con diarrea para no contagiar toda la poza o corral.",
        "En porcinos, cumple con las vacunas de SENASA (peste porcina) y mantén agua limpia siempre disponible.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Techo, drenaje y ubicación del galpón",
      puntos: [
        "Revisa calaminas, canaletas y bordes del galpón para que no entre agua de lluvia por el piso.",
        ctx.cercaRio
          ? "Al estar cerca de un cauce, verifica que las pozas o corrales estén en parte alta y no al nivel del agua."
          : "Coloca cortinas de plástico o costalillos en las mallas para cerrar en la noche y abrir cuando sale el sol.",
        "Deja una zanja limpia alrededor del galpón para desviar el agua cuando llueve fuerte.",
      ],
    }),
  },
];

export function getCrianzaPecuariaById(id: string): CrianzaPecuariaItem {
  return (
    CRIANZAS_PECUARIAS_CATALOG.find((c) => c.id === id) ||
    CRIANZAS_PECUARIAS_CATALOG[0]!
  );
}
