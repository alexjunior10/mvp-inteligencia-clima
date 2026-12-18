import type { ZonaPilotoSlug } from "./productos-agricolas-copiloto";

export type CrianzaPecuariaId =
  | "vacas"
  | "queseria"
  | "becerros"
  | "toros"
  | "ovejas"
  | "alpacas"
  | "chanchos"
  | "cuyes"
  | "aves"
  | "caprinos";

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
    id: "vacas",
    nombre: "Vacas",
    subtitulo: "Leche y ordeño",
    imagen: "/images/clientes/pecuario-vacas.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Cuida la leche y la avena ante el frío",
          resumen:
            "Con noches frías o heladas, la vaca gasta energía en calentarse y puede bajar su producción de leche si falta forraje o agua limpia.",
          queMirar: [
            "Ten fardos de avena o heno guardados bajo techo para no gastar de más en balanceado.",
            "Da agua limpia en la mañana (no helada) antes del ordeño.",
            "Cierra rendijas del cobertizo por donde entre viento frío de madrugada.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida el echadero y el pasto mojado",
          resumen:
            "Con las lluvias hay riesgo de barro donde duermen las vacas y de alfalfa o pasto muy mojado que hincha la panza.",
          queMirar: [
            "Saca el barro del echadero y abre zanjas para que no se empoce el agua.",
            "No des alfalfa mojada muy temprano; mézclala con paja o avena seca.",
            "Guarda los porongos y tu avena seca sobre maderas o tarimas.",
          ],
        };
      }
      return {
        titulo: "Buen clima para ordeño y guardar avena",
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
      titulo: "Avena, alfalfa y pasto para tus vacas",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Alfalfa o trébol mojado por lluvia o rocío a las 5 a.m. puede hinchar la panza (timpanismo). Déjala orear un poco o mézclala con heno o paja seca."
          : "Aprovecha el sol para cortar y secar tu avena forrajera o alfalfa (heno/ensilado) y asegurar comida sin pagar de más en balanceado.",
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Evita pastorear en bofedales o acequias con agua estancada: ahí vive el caracol de la alicuya (Fasciola), que daña el hígado de la vaca."
          : "Si ya viene la época seca o de heladas, reserva parte de tu avena en lugar seco y elevado para que no le entre humedad.",
        "Revisa tus fardos o sacos de alimento: si se mojan crean hongos y bajan la leche.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Salud de tus vacas (guía SENASA)",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Con barro en el corral limpia ubres y pezones antes y después del ordeño para evitar mastitis."
          : "Con cambios de pasto tierno o clima, vigila digestión y aplica vitaminas según recomendación veterinaria.",
        "Cumple con las vacunas preventivas de SENASA (como carbunco / pierna negra), sobre todo antes de lluvias fuertes o cambios de pasto.",
        "Si notas una vaca triste, con fiebre o que dejó de comer, consulta rápido al veterinario zonal antes de perder producción.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Cobertizo, echadero y punto fijo",
      puntos: [
        ctx.cercaRio
          ? "Tu zona está cerca de un río o quebrada: nunca dejes vacas amarradas (punto fijo) en la orilla cuando llueve en las alturas."
          : "Si tienes vacas en punto fijo en chacra, ten un espacio techado listo para moverlas cuando caiga lluvia fuerte o granizo.",
        "Revisa el techo del cobertizo y tapa huecos por donde entre corriente de aire frío en la madrugada.",
        "Haz una zanja pequeña alrededor del corral para que el agua de lluvia corra afuera y no haga barro.",
      ],
    }),
  },
  {
    id: "queseria",
    nombre: "Quesería / Lácteos",
    subtitulo: "Leche, queso y acopio",
    imagen: "/images/clientes/pecuario-vacas.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida la limpieza del ordeño y la salida del queso",
          resumen:
            "Con lluvias y trochas mojadas, el acopiador puede retrasarse y el barro en el corral puede manchar la leche y el queso.",
          queMirar: [
            "Lava bien ubres y porongos para evitar mastitis y leche cortada.",
            "Ten moldes, sal y lugar fresco y limpio por si toca transformar leche en queso.",
            "Coordina temprano la salida de leche o quesos antes que la lluvia cierre el camino.",
          ],
        };
      }
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Protege el cuajo y la producción de leche en frío",
          resumen:
            "En madrugadas heladas baja el volumen de leche si falta avena y la sala de queso necesita temperatura estable para cuajar bien.",
          queMirar: [
            "Asegura avena o heno seco para las vacas y agua tibia/limpia en la mañana.",
            "Cuida que no entre viento helado a tu espacio donde cuajas el queso.",
            "Mantén los quesos frescos en estantes limpios y ventilados.",
          ],
        };
      }
      return {
        titulo: "Buen clima para acopio de leche y quesería",
        resumen:
          "Semana estable para mantener calidad de leche, buen rendimiento en queso y entrega puntual al mercado o planta.",
        queMirar: [
          "Limpia diariamente porongos, baldes y mesa de quesería con agua hervida.",
          "Aprovecha para secar avena de reserva y sostener la leche todo el año.",
          "Revisa precios locales para no vender tu leche o queso por debajo del mercado.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Forraje para buena calidad y grasa de leche",
      puntos: [
        "Una vaca bien alimentada con avena seca y alfalfa oreada da leche con mejor rendimiento para hacer queso.",
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Evita pasto con exceso de barro o alfalfa muy mojada; puede alterar el sabor y la digestión de la vaca."
          : "Reserva fardos de avena o ensilado para que la producción de leche no caiga fuerte en los meses sin lluvia.",
        "Da siempre agua limpia en bebedero lavado para cuidar la salud y calidad de la leche.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Higiene de leche, ubres y quesería",
      puntos: [
        "Lava y seca las ubres antes del ordeño; la mastitis reduce litros y malogra el cuajado del queso.",
        ctx.helada || ctx.frio
          ? "En zonas frías, cuida que el ambiente de elaboración esté cerrado del polvo y del viento helado."
          : "Mantén los porongos y quesos en lugar fresco y con sombra hasta que pase el acopio.",
        "Cumple con el calendario de SENASA y desparasitación (la alicuya baja la leche hasta en 20%).",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Sala de ordeño, almacén y salida al camino",
      puntos: [
        "Separa el echadero de barro del lugar limpio donde ordeñas y guardas los porongos.",
        ctx.cercaRio
          ? "Si tu ruta cruza quebrada o río, ten un plan alterno de salida para que la leche del día no se pierda."
          : "Mantén techado el área de ordeño y almacenamiento de quesos sin goteras.",
        "Guarda los quesos sobre tarimas o maderas limpias, nunca directo en el suelo.",
      ],
    }),
  },
  {
    id: "becerros",
    nombre: "Becerros",
    subtitulo: "Terneros y crías",
    imagen: "/images/clientes/pecuario-vacas.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Alerta para becerros: protégelos de la helada",
          resumen:
            "Los becerros y terneros son los que más rápido enferman de neumonía o diarrea cuando baja la temperatura de madrugada.",
          queMirar: [
            "Guarda siempre al becerro bajo techo seco, con cama de paja limpia y sin viento.",
            "No lo dejes dormir sobre tierra húmeda ni al aire libre en punto fijo.",
            "Revisa si amanece con moco, tos o sin ganas de mamar.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Evita piso mojado y diarreas en tus becerros",
          resumen:
            "La lluvia y el barro mojan la barriga del becerro y traen resfríos y diarreas rápidas.",
          queMirar: [
            "Cambia la paja o cama húmeda apenas se moje.",
            "Cuida que el agua que toma esté limpia, nunca de charcos.",
            "Mantén al becerro bajo cobertizo cuando cae lluvia o granizo.",
          ],
        };
      }
      return {
        titulo: "Buen clima para el crecimiento del becerro",
        resumen:
          "Semana tranquila para que el becerro gane peso con buen forraje tierno, agua limpia y sol.",
        queMirar: [
          "Asegura sombra o techo limpio durante horas de sol fuerte.",
          "Limpia baldes o bebederos todos los días para evitar diarreas.",
          "Ten al día sus vitaminas y desparasitación según edad.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Leche, avena tierna y agua para becerros",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "No dejes que el becerro coma pasto muy mojado por lluvia o rocío: le provoca diarrea e hinchazón de panza."
          : "Combina su leche con heno fino de avena o alfalfa bien orearada para que desarrolle rápido su panza.",
        "El agua del becerro debe estar siempre limpia y fresca (no de acequias sucias ni agua helada de madrugada).",
        "Guarda el heno o alimento del becerro separado del suelo para que no junte hongos.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Prevención de neumonía y diarreas (SENASA)",
      puntos: [
        ctx.helada || ctx.frio
          ? "Con frío fuerte, aplica golpe vitamínico (A-D-E) con tu veterinario zonal para reforzar defensas del becerro contra la neumonía."
          : "Si ves heces líquidas o amarillas, separa al becerro, dale hidratación limpia y consulta rápido al veterinario.",
        "Desinfecta el ombligo en recién nacidos y asegúrate de que tomen su calostro en las primeras horas.",
        "Cumple con el calendario de vacunas (carbunco / clostridiosis) desde los primeros meses.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Cuna seca y cobertizo para becerros",
      puntos: [
        "El becerro necesita un rincón cerrado por 3 lados para cortar el viento helado de la madrugada.",
        "Pon una base seca (paja seca o tarima con cama) para aislarlo del frío del suelo.",
        ctx.cercaRio
          ? "Nunca amarres terneros cerca de quebradas o ríos cuando llueve arriba."
          : "Haz una zanja alrededor del corralito para que el agua de lluvia no entre por debajo.",
      ],
    }),
  },
  {
    id: "toros",
    nombre: "Toros",
    subtitulo: "Compra y engorde",
    imagen: "/images/clientes/pecuario-toros.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida la panza del toro y el piso del corral",
          resumen:
            "Los toros de engorde son muy delicados del estómago; el pasto muy mojado o el alimento húmedo los atrasa en peso.",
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
    id: "ovejas",
    nombre: "Ovejas",
    subtitulo: "Pastoreo y corderos",
    imagen: "/images/clientes/pecuario-ovinos.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Protege tus corderos y madres del frío",
          resumen:
            "Las madrugadas heladas y granizadas golpean primero a los corderos pequeños y ovejas preñadas.",
          queMirar: [
            "Encierra a madres con cordero bajo cobertizo antes del atardecer.",
            "No saques a pastar muy temprano cuando el pasto sigue escarchado.",
            "Ten heno de avena guardado para los días de helada.",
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
            "Evita que pasten todo el día en zonas inundadas o acequias estancadas.",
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
      titulo: "Pastos naturales, avena y cuidado de panza",
      puntos: [
        ctx.helada || ctx.frio
          ? "Con helada el pasto natural se quema; suelta heno de avena en el corral para que las madres mantengan leche."
          : "Evita que coman pasto tierno en exceso de golpe después de las primeras lluvias (riesgo de enterotoxemia en corderos).",
        "En bofedales o acequias con mucha agua estancada vive el caracol de la alicuya; rota las zonas de pastoreo.",
        "Guarda fardos de avena sobre piedras o maderas para que la humedad del suelo no los malogre.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Salud de ovejas y corderos (SENASA)",
      puntos: [
        ctx.helada || ctx.frio
          ? "Frente a heladas y granizadas, los corderos sufren neumonía y diarrea. Aplica vitaminas (A-D-E) y resguárdalos del viento."
          : "Con mucha humedad revisa patas y pezuñas para evitar cojeras (pedera) y controla piojos o sarna.",
        "Cumple las campañas de SENASA contra enterotoxemia y carbunco en la majada.",
        "Si una oveja o cordero se queda atrás del rebaño, revísalo rápido antes de que empeore.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Corral, cobertizo y ruta de pastoreo",
      puntos: [
        "Un cobertizo techado y cerrado del lado donde sopla el viento reduce mucho la muerte de corderos en noches de helada.",
        ctx.cercaRio
          ? "Con lluvias en las partes altas, cuida que las ovejas no crucen quebradas crecidas."
          : "Abre una zanja alrededor del dormitorio para desviar el agua de lluvia y mantener el piso seco.",
        "Deja una parte del corral con paja seca para las ovejas recién paridas.",
      ],
    }),
  },
  {
    id: "alpacas",
    nombre: "Alpacas",
    subtitulo: "Altura, bofedales y crías",
    imagen: "/images/clientes/pecuario-ovinos.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Alerta en altura: protege tus crías de helada",
          resumen:
            "En puna, las heladas intensas y nevadas pueden quemar el pasto y enfriar rápido a las crías recién nacidas.",
          queMirar: [
            "Resguarda a las crías pequeñas y madres bajo cobertizo en la noche.",
            "Ten fardos de avena listos por si cae nevada o escarcha fuerte.",
            "Revisa pezuñas y boca de los animales si falta pasto.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Cuida el dormitorio seco y rota bofedales",
          resumen:
            "Con lluvias seguidas, el piso embarrado del corral causa diarreas y sarna si no se limpia.",
          queMirar: [
            "Evita que duerman sobre barro; usa dormideros en parte alta o con drenaje.",
            "Rota los bofedales para no juntar parásitos (alicuya) ni diarreas.",
            "Vigila a las crías tras tardes de lluvia con granizo.",
          ],
        };
      }
      return {
        titulo: "Buen clima para pastoreo en bofedal y puna",
        resumen:
          "Semana tranquila para pastoreo normal, revisión de fibra y reserva de avena seca.",
        queMirar: [
          "Almacena avena forrajera seca para los meses más fríos.",
          "Revisa signos de sarna o piojos y programa desparasitación.",
          "Mantén limpio el cobertizo y los bebederos.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Bofedales, pajonales y avena de reserva",
      puntos: [
        ctx.helada || ctx.frio
          ? "Cuando la helada o nevada tapa el pasto natural, apoya con heno de avena guardado para evitar que bajen de peso."
          : "Rota las zonas de bofedal para que no se sobrecarguen y disminuya el riesgo de parásitos.",
        "Evita que tomen agua estancada y sucia cerca de dormideros.",
        "Guarda tu avena forrajera bajo techo y sobre tarima para que dure toda la campaña.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Cuidado de crías y prevención SENASA",
      puntos: [
        ctx.helada || ctx.frio
          ? "Las crías pequeñas necesitan abrigo y vitaminas (A-D-E) para resistir la neumonía y la diarrea por frío."
          : "Con humedad vigila sarna en patas/orejas y diarreas en crías (enterotoxemia).",
        "Cumple con las dosificaciones antiparasitarias y vacunas de campaña de SENASA.",
        "Mantén limpia el área donde paren las madres.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Cobertizo y dormideros en zona alta",
      puntos: [
        "Ubica el cobertizo en ladera seca mirando al sol de la mañana y protegido del viento fuerte.",
        ctx.cercaRio
          ? "No dejes el rebaño en partes bajas junto a quebradas cuando llueve en las cumbres."
          : "Haz zanjas de desvío alrededor del dormidero para que no se empoce el agua.",
        "Separa un espacio techado y seco exclusivamente para madres con cría.",
      ],
    }),
  },
  {
    id: "chanchos",
    nombre: "Chanchos",
    subtitulo: "Porcinos y lechones",
    imagen: "/images/clientes/pecuario-menores.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Abriga a tus lechones del frío nocturno",
          resumen:
            "Los lechones pequeños pierden calor muy rápido de madrugada si el corral tiene humedad o viento frío.",
          queMirar: [
            "Pon cama seca (paja o viruta limpia) en el rincón de los lechones.",
            "Tapa rendijas o costados del corral donde entre aire helado.",
            "Asegura agua limpia y comida seca.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Mantén el corral limpio y sin agua empozada",
          resumen:
            "Con lluvias, el barro mezclado con estiércol trae diarreas, hongos y mal olor en los chanchos.",
          queMirar: [
            "Revisa techos y canaletas para que no entre agua al corral.",
            "Guarda el alimento (maíz, afrecho o balanceado) sobre tarimas bajo techo.",
            "Limpia el piso y separa a cualquier chancho que amanezca con diarrea.",
          ],
        };
      }
      return {
        titulo: "Buen clima para engorde y limpieza",
        resumen:
          "Semana favorable para mantener el corral ventilado, con buena comida y agua limpia.",
        queMirar: [
          "Lava comederos y bebederos todos los días.",
          "Mantén agua fresca disponible (los chanchos sufren con el calor fuerte).",
          "Verifica vacunas vigentes de SENASA (peste porcina).",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Alimento seco, maíz y agua limpia",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Guarda el maíz, afrecho o balanceado sobre maderas y bien tapado: el alimento con moho enferma rápido al chancho."
          : "Lava bien restos de cocina o verduras antes de darlos; nunca des comida podrida o fermentada.",
        "El chancho necesita agua limpia todo el día en bebedero limpio, separada de donde orina o defeca.",
        "Asegura provisión de alimento para no frenar el engorde si suben los precios en feria.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Sanidad en porcinos (SENASA)",
      puntos: [
        "Cumple estrictamente con la vacuna contra la peste porcina clásica (SENASA) para proteger toda tu inversión.",
        ctx.helada || ctx.frio
          ? "Las corrientes de aire frío y piso mojado causan tos y diarrea mortal en lechones."
          : "Desparasita periódicamente y controla ácaros/sarna si ves que se rascan contra las paredes.",
        "Si compras un chancho nuevo en feria, tenlo separado al menos 2 semanas antes de juntarlo con los tuyos.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Corral, techo y drenaje",
      puntos: [
        "El piso debe tener ligera caída hacia afuera para poder barrer y lavar sin que quede agua estancada.",
        ctx.cercaRio
          ? "Nunca arrojes desechos del corral al río ni ubiques el corral en orilla inundable."
          : "Techa al menos la mitad del corral para proteger del sol fuerte y de las lluvias.",
        "Cierra con muro o plástico los costados por donde golpea el viento frío.",
      ],
    }),
  },
  {
    id: "cuyes",
    nombre: "Cuyes",
    subtitulo: "Pozas, alfalfa y galpón",
    imagen: "/images/clientes/pecuario-menores.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Ojo con la alfalfa mojada y cama húmeda",
          resumen:
            "En cuyes, dar alfalfa mojada por lluvia o dejar las pozas húmedas produce hinchazón de panza y muerte rápida.",
          queMirar: [
            "Orea siempre la alfalfa o chala bajo techo antes de darla en las pozas.",
            "Cambia la cama húmeda de inmediato y revisa goteras en calaminas.",
            "No amontones el pasto cortado para que no se caliente.",
          ],
        };
      }
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Evita corrientes de aire frío en el galpón",
          resumen:
            "Las crías de cuy sufren rápido de moquillo y neumonía cuando entra viento helado de madrugada.",
          queMirar: [
            "Baja cortinas o cierra ventanas en la noche y ábrelas cuando sale el sol.",
            "Pon buena cama seca en las pozas de madres con crías.",
            "Revisa que no queden huecos en puertas o techos.",
          ],
        };
      }
      return {
        titulo: "Buen clima para ventilar el galpón",
        resumen:
          "Semana tranquila para limpiar pozas, orear bien la alfalfa y cuidar las crías.",
        queMirar: [
          "Ventila el galpón en horas de sol para evitar malos olores.",
          "Mantén agua limpia si les das alimento seco o balanceado.",
          "Separa machos, hembras y crías por tamaño para evitar golpes.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Alfalfa, chala y alimento seco para cuyes",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "Regla clave: NUNCA des alfalfa o pasto recién cortado mojado por lluvia o rocío. Déjalo orear extendido bajo techo."
          : "Corta tu alfalfa temprano pero no la amontones en saco cerrado, porque se calienta y enferma al cuy.",
        "Sube los sacos de afrecho o balanceado sobre tarimas para que no absorban humedad del piso.",
        "Coloca el pasto en forrajeras o rejillas limpias para que no lo pisen ni lo ensucien.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Cuidado sanitario en pozas",
      puntos: [
        ctx.helada || ctx.frio
          ? "Si escuchas estornudos o ves moco en los cuyes, cierra rendijas nocturnas y limpia la cama húmeda."
          : "Con humedad y calor aparecen piojos, ácaros (sarna) y hongos; desinfecta pozas vacías con cal o fuego.",
        "Separa de inmediato a cualquier cuy erizado, triste o con diarrea para no contagiar toda la poza.",
        "Evita que entren perros, gatos o ratones al galpón.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Galpón, cortinas y zanjas",
      puntos: [
        "Pon cortinas de plástico o costalillos en las mallas para cerrar en la noche/lluvia y abrir de día.",
        ctx.cercaRio
          ? "Al estar cerca de un cauce, ubica el galpón en parte alta y nunca al nivel del agua."
          : "Revisa calaminas y deja una zanja limpia alrededor del galpón para que no entre agua por el piso.",
        "Mantén buena iluminación y ventilación alta sin corrientes directas sobre las pozas.",
      ],
    }),
  },
  {
    id: "aves",
    nombre: "Gallinas",
    subtitulo: "Galpón, postura y pollos",
    imagen: "/images/clientes/pecuario-menores.jpg",
    getResumenClima: (ctx) => {
      if (ctx.helada || ctx.frio) {
        return {
          titulo: "Abriga el galpón contra el moquillo y frío",
          resumen:
            "El viento frío de madrugada baja la postura de huevos y causa resfrío (moquillo) rápido en gallinas y pollitos.",
          queMirar: [
            "Cierra cortinas o mantas en la noche sin tapar del todo la respiración arriba.",
            "Mantén cama seca (viruta o paja) y sin goteras.",
            "Lava bebederos y da agua limpia cada mañana.",
          ],
        };
      }
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Mantén seca la cama del galpón",
          resumen:
            "Con mucha humedad se moja el piso del corral, aparecen diarreas y baja la salud de las aves.",
          queMirar: [
            "Cambia los sectores de cama mojada cerca de puertas o mallas.",
            "Guarda el maíz y balanceado en recipientes tapados o sobre tarimas.",
            "Evita charcos en el patio donde pican las gallinas.",
          ],
        };
      }
      return {
        titulo: "Buen clima para postura y crianza de aves",
        resumen:
          "Semana tranquila para mantener limpio el galpón, buena postura y aves sanas.",
        queMirar: [
          "Ventila bien el galpón en las horas de sol.",
          "Mantén agua fresca todo el día y comederos a la altura del lomo.",
          "Revisa vacunas de campaña contra Newcastle.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Maíz, balanceado y agua limpia",
      puntos: [
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "El maíz o balanceado húmedo forma hongos peligrosos; guárdalo en lugar seco y elevado del piso."
          : "Mantén horarios fijos de comida y comederos limpios para aprovechar cada kilo de alimento.",
        "El agua sucia es la causa #1 de diarreas en aves: lava los bebederos todos los días.",
        "Si comen pasto o alfalfa picada en patio, evita zonas con agua empozada.",
      ],
    }),
    getDetalleSalud: (ctx) => ({
      titulo: "Prevención de moquillo y vacunas (SENASA)",
      puntos: [
        "Cumple con la vacunación contra Newcastle y bronquitis (SENASA), sobre todo ante cambios bruscos de clima.",
        ctx.helada || ctx.frio
          ? "Si escuchas ronquido, estornudo o ves ojos hinchados, separa el ave enferma y protege el galpón del viento nocturno."
          : "Controla piojos y ácaros en nidales y perchas limpiando con frecuencia.",
        "No mezcles aves recién compradas en feria sin observarlas primero por separado.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Galpón, nidales y drenaje",
      puntos: [
        "Asegura un techo sin goteras y cortinas en los costados donde golpea la lluvia o viento.",
        ctx.cercaRio
          ? "Ubica el galpón en zona alta fuera del alcance de crecidas de río o quebrada."
          : "Haz una zanja alrededor del galpón para desviar el agua de lluvia y mantener la cama seca.",
        "Coloca perchas o dormideros elevados para que no duerman directo sobre el suelo frío.",
      ],
    }),
  },
  {
    id: "caprinos",
    nombre: "Caprinos",
    subtitulo: "Cabras, leche y crías",
    imagen: "/images/clientes/pecuario-ovinos.jpg",
    getResumenClima: (ctx) => {
      if (ctx.lluviaFuerte || ctx.lluviaModerada) {
        return {
          titulo: "Resguarda tus cabras del barro y humedad",
          resumen:
            "Las cabras son muy sensibles a dormir en piso mojado; la humedad les trae cojeras (pedera) y resfríos rápido.",
          queMirar: [
            "Mantén un corral techado y seco para la noche.",
            "Revisa pezuñas después de caminar en barro o acequias.",
            "Cuida que las crías no se mojen con lluvia fuerte.",
          ],
        };
      }
      return {
        titulo: "Buen clima para pastoreo y sombra en corral",
        resumen:
          "Clima favorable para pastoreo; asegúrate de tener agua fresca y sombra en horas de sol fuerte.",
        queMirar: [
          "Deja agua limpia y sombra suficiente en el corral al mediodía.",
          "Limpia comederos y guarda rastrojo o chala seca de reserva.",
          "Mantén al día desparasitación y vacunas de SENASA.",
        ],
      };
    },
    getDetallePastos: (ctx) => ({
      titulo: "Rastrojo, chala y algarrobo para caprinos",
      puntos: [
        "Combina el ramoneo o pastoreo con rastrojo de maíz, chala o heno seco cuando falte lluvia.",
        ctx.lluviaFuerte || ctx.lluviaModerada
          ? "No dejes que coman pasto muy tierno o mojado de golpe en la mañana para evitar diarreas."
          : "Asegura puntos de agua limpia cerca de la zona de pastoreo en días de calor.",
        "Guarda alimento suplementario sobre maderas para que no le entre humedad.",
      ],
    }),
    getDetalleSalud: () => ({
      titulo: "Sanidad en cabras y cabritos (SENASA)",
      puntos: [
        "Cumple con las campañas sanitarias de SENASA (carbunco, brucelosis y control de parásitos).",
        "Protege a los cabritos recién nacidos del viento y piso húmedo en sus primeros días.",
        "Si ves cojera, tos o ubres inflamadas, separa al animal y consulta al técnico veterinario.",
      ],
    }),
    getDetalleCobertizo: (ctx) => ({
      titulo: "Corral seco, sombra y drenaje",
      puntos: [
        "Las cabras necesitan sombra contra el sol fuerte y techo seco si cae lluvia inesperada.",
        ctx.cercaRio
          ? "Evita ubicar el corral en el cauce de quebradas secas que pueden activarse con lluvias de sierra."
          : "Haz limpieza frecuente del estiércol para mantener seco el piso del corral.",
        "Asegura cercos firmes y buena ventilación.",
      ],
    }),
  },
];

const ORDEN_PECUARIO_POR_ZONA: Record<ZonaPilotoSlug, CrianzaPecuariaId[]> = {
  panao: ["vacas", "becerros", "toros", "ovejas", "alpacas", "cuyes", "chanchos", "aves"],
  morochucos: ["vacas", "queseria", "becerros", "toros", "ovejas", "alpacas", "cuyes", "chanchos"],
  aucayacu: ["vacas", "toros", "chanchos", "aves", "cuyes", "becerros"],
};

const ORDEN_PECUARIO_POR_DEPARTAMENTO: Record<string, CrianzaPecuariaId[]> = {
  Cajamarca: ["vacas", "queseria", "becerros", "toros", "cuyes", "chanchos", "ovejas", "aves"],
  Lambayeque: ["chanchos", "aves", "caprinos", "vacas", "toros", "becerros", "cuyes"],
  Junín: ["vacas", "queseria", "cuyes", "ovejas", "toros", "becerros", "chanchos", "aves"],
  Pasco: ["ovejas", "alpacas", "vacas", "becerros", "toros", "cuyes", "chanchos", "aves"],
  Cusco: ["vacas", "queseria", "cuyes", "ovejas", "becerros", "toros", "chanchos", "aves"],
  Puno: ["vacas", "queseria", "becerros", "toros", "ovejas", "alpacas", "chanchos", "cuyes"],
};

const DISTRITOS_SELVA_ALTA = new Set([
  "oxapampa-pasco",
  "villa-rica-pasco",
  "chanchamayo-junin",
  "jaen-cajamarca",
]);

const DISTRITOS_PUNA_ALPACAS = new Set([
  "junin-junin",
  "espinar-cusco",
  "santo-tomas-cusco",
  "sicuani-cusco",
]);

export function getCrianzasOrdenadasPorDepartamento(
  departamento: string,
  distritoId?: string
): CrianzaPecuariaItem[] {
  let order = ORDEN_PECUARIO_POR_DEPARTAMENTO[departamento] || ORDEN_PECUARIO_POR_DEPARTAMENTO.Puno!;
  if (distritoId && DISTRITOS_SELVA_ALTA.has(distritoId)) {
    order =
      departamento === "Pasco"
        ? ["vacas", "queseria", "becerros", "toros", "chanchos", "aves", "cuyes"]
        : ["vacas", "toros", "chanchos", "aves", "cuyes", "becerros"];
  } else if (distritoId && DISTRITOS_PUNA_ALPACAS.has(distritoId)) {
    order = ["vacas", "alpacas", "ovejas", "becerros", "toros", "queseria", "cuyes", "chanchos"];
  }
  return order
    .map((id) => CRIANZAS_PECUARIAS_CATALOG.find((c) => c.id === id))
    .filter((c): c is CrianzaPecuariaItem => Boolean(c));
}

export function getCrianzasOrdenadasPorZona(zona: ZonaPilotoSlug): CrianzaPecuariaItem[] {
  const order = ORDEN_PECUARIO_POR_ZONA[zona] || ORDEN_PECUARIO_POR_ZONA.panao;
  return order
    .map((id) => CRIANZAS_PECUARIAS_CATALOG.find((c) => c.id === id))
    .filter((c): c is CrianzaPecuariaItem => Boolean(c));
}

export function getCrianzaPecuariaById(id: string): CrianzaPecuariaItem {
  return (
    CRIANZAS_PECUARIAS_CATALOG.find((c) => c.id === id) ||
    CRIANZAS_PECUARIAS_CATALOG[0]!
  );
}
