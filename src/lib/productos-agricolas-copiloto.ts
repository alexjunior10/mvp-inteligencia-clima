export type ZonaPilotoSlug = "panao" | "aucayacu" | "morochucos";

export interface ProductoAgricolaInfo {
  id: string;
  nombre: string;
  etiquetaLista: string;
  imagen: string;
  badge: string;
  chips: [string, string, string];
  /** Orden de prioridad por zona (menor número = más evaluado en Caja Los Andes) */
  prioridadPorZona: Partial<Record<ZonaPilotoSlug, number>>;
  /** Explicación simple de cómo suele estar la chacra según el mes (1-12) */
  getEpocaSimple: (mes: number, zona: ZonaPilotoSlug) => string;
  /** Explicación en palabras simples de cómo afecta el clima actual / FEN */
  getAfectacionSimple: (params: {
    zona: ZonaPilotoSlug;
    lluviaFuerte: boolean;
    lluviaModerada: boolean;
    helada: boolean;
    frio: boolean;
    cercaRio: boolean;
  }) => {
    titulo: string;
    resumen: string;
    queMirar: [string, string, string];
  };
}

export const PRODUCTOS_AGRICOLAS_COPILOTO: ProductoAgricolaInfo[] = [
  {
    id: "papa",
    nombre: "Papa",
    etiquetaLista: "Papa (cultivo principal)",
    imagen: "/images/copiloto/prod-papa.jpg",
    badge: "Cultivo Principal · Papa",
    chips: ["Cuidado con rancha", "Revisar zanjas", "Helada / granizo"],
    prioridadPorZona: { panao: 1, morochucos: 1 },
    getEpocaSimple: (mes) => {
      if (mes >= 9 && mes <= 11) {
        return "Entre septiembre y noviembre suele ser época de siembra y brote de la papa (confirmar con el cliente si sembró antes o con riego).";
      }
      if (mes === 12 || mes <= 2) {
        return "En esta época la papa suele estar creciendo y formando las papas bajo tierra (confirmar con el cliente en qué semana va su chacra).";
      }
      if (mes >= 3 && mes <= 6) {
        return "Entre marzo y junio la papa suele entrar a maduración y cosecha (confirmar si ya está sacando o guardando sacos).";
      }
      return "En meses secos suele haber papa solo en chacras con riego (confirmar fecha de cosecha con el cliente).";
    },
    getAfectacionSimple: ({ zona, lluviaFuerte, lluviaModerada, helada, frio }) => {
      if (zona === "morochucos" || helada || frio) {
        return {
          titulo: helada || frio
            ? "Peligro de hielo de madrugada y granizo en la hoja"
            : "Vigilar heladas nocturnas y lluvias de temporada",
          resumen:
            "En altura, cuando cae helada o granizo, la hoja de la papa se quema de golpe y la planta deja de engrosar la papa bajo tierra. Si además llueve seguido, el agua se empoza en partes planas.",
          queMirar: [
            "Preguntar si ya aporcó alto (subió tierra al pie de la planta) para proteger las papas del frío y del agua.",
            "Ver si la chacra está en pampa fría (donde cae más hielo) o en ladera abrigada.",
            "Confirmar si tiene abono o remedio guardado por si cae granizo o helada ligera.",
          ],
        };
      }
      if (lluviaFuerte || lluviaModerada) {
        return {
          titulo: "Con tanta lluvia aparece la 'rancha' y se pudre la papa",
          resumen:
            "Cuando llueve seguido y hace algo de calor (como en Panao), las hojas se manchan y se secan rápido ('rancha'), y el agua empozada pudre la papa bajo tierra. Además la lluvia lava el remedio y el cliente gasta más.",
          queMirar: [
            "Ver en la visita si la chacra tiene zanjas abiertas para que corra el agua y no se haga barro.",
            "Preguntar si ya fumigó esta semana contra la rancha y si tiene plata para repetir si sigue lloviendo.",
            "Revisar que el camino permita entrar camión para sacar los sacos cuando coseche.",
          ],
        };
      }
      return {
        titulo: "Clima estable para el crecimiento de la papa",
        resumen:
          "Sin lluvias excesivas ni heladas fuertes en estos días, la planta crece pareja. Igual conviene cuidar el riego o las lluvias que vengan más adelante.",
        queMirar: [
          "Confirmar si la chacra depende solo de lluvia o tiene riego de apoyo.",
          "Revisar que las hojas estén verdes y sin manchas oscuras.",
          "Asegurar que las fechas de pago coincidan con el mes en que realmente va a vender los sacos.",
        ],
      };
    },
  },
  {
    id: "arroz",
    nombre: "Arroz",
    etiquetaLista: "Arroz (cultivo principal)",
    imagen: "/images/copiloto/prod-arroz.jpg",
    badge: "Cultivo Principal · Arroz",
    chips: ["Pozas y bordos", "Crecida de río", "Camino y secado"],
    prioridadPorZona: { aucayacu: 1 },
    getEpocaSimple: (mes) => {
      if (mes >= 10 || mes <= 1) {
        return "En esta temporada de lluvias en selva suele ser siembra, trasplante o macollo del arroz (confirmar con el cliente si su poza ya está verde o recién sembrada).";
      }
      if (mes >= 2 && mes <= 5) {
        return "Entre febrero y mayo muchas pozas de arroz entran a espigado y cosecha (confirmar cuándo entra la cosechadora o cuándo saca los sacos).";
      }
      return "En meses menos lluviosos suele haber arroz en zonas con canal de riego o descanso de poza (confirmar con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada, cercaRio }) => {
      if (lluviaFuerte || (lluviaModerada && cercaRio)) {
        return {
          titulo: "Riesgo de desborde en las pozas y traba para sacar el arroz",
          resumen:
            "Aunque el arroz necesita agua, cuando llueve muy fuerte el río o quebrada se rebalsa, rompe los bordos y se lleva la semilla o tumba la planta. Si está por cosechar, la lluvia no deja secar el grano y tranca las trochas.",
          queMirar: [
            "Ver si la poza está pegada al río o quebrada y si sus bordos están altos y firmes.",
            "Preguntar cómo saca el arroz en cáscara: si el camino o puente se corta con lluvia, se queda sin vender a tiempo.",
            "Confirmar si tiene lona o lugar bajo techo para guardar y secar el arroz si llueve en cosecha.",
          ],
        };
      }
      return {
        titulo: "Buena humedad para el arroz, cuidando desagües y caminos",
        resumen:
          "El arroz aprovecha bien la lluvia moderada mientras no se desborde el agua de la poza ni se cierren los accesos.",
        queMirar: [
          "Revisar que la poza tenga salida de agua para botar el exceso cuando caiga aguacero fuerte.",
          "Confirmar fecha estimada de cosecha y si hay comprador seguro en la zona.",
          "Verificar que la planta esté pareja y sin plagas en las hojas.",
        ],
      };
    },
  },
  {
    id: "zapallo",
    nombre: "Zapallo",
    etiquetaLista: "Zapallo",
    imagen: "/images/copiloto/prod-zapallo.jpg",
    badge: "Cultivo Comercial · Zapallo",
    chips: ["Pudrición en suelo", "Caída de flor", "Salida en camión"],
    prioridadPorZona: { panao: 2 },
    getEpocaSimple: (mes) => {
      if (mes >= 10 || mes <= 2) {
        return "En estos meses el zapallo suele estar echando guías, floreando o cuajando frutos (confirmar con el cliente si ya tiene zapallos formándose).";
      }
      return "Suele estar en cosecha o preparación de nueva campaña según riego (confirmar fecha de corte con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "La mucha humedad pudre el zapallo en el suelo y bota la flor"
        : "Vigilar humedad del suelo y salida de cosecha",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "Cuando llueve seguido, las flores se caen y el zapallo que descansa sobre barro se pudre por debajo. Como pesa bastante, si se corta la carretera por derrumbe no se puede sacar al mercado."
          : "Con clima más tranquilo el zapallo cuaja mejor, cuidando siempre que no falte agua ni se maltrate al cargar.",
      queMirar: [
        "Ver si la chacra tiene pendiente para que corra el agua y no quede el zapallo sobre charco.",
        "Preguntar si ponen paja o base seca debajo del fruto para que no se pudra.",
        "Confirmar si el camión comprador entra directo a la chacra o si hay riesgo de corte en la vía.",
      ],
    }),
  },
  {
    id: "cacao",
    nombre: "Cacao",
    etiquetaLista: "Cacao",
    imagen: "/images/copiloto/prod-cacao.jpg",
    badge: "Cultivo Permanente · Cacao",
    chips: ["Mazorca negra", "Cosecha semanal", "Secado de grano"],
    prioridadPorZona: { aucayacu: 2 },
    getEpocaSimple: (mes) => {
      if (mes >= 11 || mes <= 4) {
        return "En temporada de lluvias el cacao suele estar cargando mazorcas y entrando a meses fuertes de cosecha (confirmar con el cliente cuántas arrobas saca por semana).";
      }
      return "El cacao produce todo el año, con menor volumen o poda entre junio y octubre (confirmar producción actual del cacaotal).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "Calor y lluvia fuerte manchan y pudren la mazorca de cacao"
        : "Cacaotal con menor presión de humedad, cuidar poda y secado",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "En Aucayacu, el calor húmedo hace que las mazorcas se pongan blancas o negras ('monilia' o pudrición) y se pierda buena parte de la cosecha si no se limpian cada semana. Además cuesta secar bien el grano."
          : "Con menos lluvia hay menos mazorca podrida y el grano seca mejor al sol.",
      queMirar: [
        "Entrar al cacaotal y ver si el cliente corta y entierra las mazorcas manchadas cada semana.",
        "Ver si los árboles están podados para que entre aire y sol (cacaotal cerrado se pudre más).",
        "Preguntar dónde seca el cacao: si tiene secador o techo para que no se malogre con la lluvia.",
      ],
    }),
  },
  {
    id: "arveja",
    nombre: "Arveja",
    etiquetaLista: "Arveja",
    imagen: "/images/copiloto/prod-arveja.jpg",
    badge: "Campaña Corta · Arveja",
    chips: ["Venta en verde", "Ojo con granizo", "No empozar agua"],
    prioridadPorZona: { panao: 3 },
    getEpocaSimple: (mes) => {
      if (mes >= 10 || mes <= 2) {
        return "En esta época la arveja suele estar creciendo o empezando a florear y echar vaina (confirmar si la vende en verde o seca).";
      }
      return "Suele estar en cosecha o campaña chica con riego (confirmar fecha de venta con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada, helada }) => ({
      titulo: helada
        ? "Cuidado con helada o granizo en plena flor de arveja"
        : lluviaFuerte || lluviaModerada
        ? "El exceso de agua amarillea la planta y mancha la vaina"
        : "Buena condición para el desarrollo de la arveja",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "La arveja se seca o amarillea rápido cuando la raíz queda en barro varios días, y la lluvia fuerte mancha las vainas bajando el precio en mercado."
          : "Sin lluvias excesivas ni heladas, la arveja rinde parejo y da retorno rápido al productor.",
      queMirar: [
        "Ver que los surcos no junten agua y las matas estén verdes desde abajo.",
        "Preguntar si vende en vaina verde (caja rápida) o grano seco (demora más).",
        "Confirmar si tiene tutores o palos en caso sea variedad alta.",
      ],
    }),
  },
  {
    id: "platano",
    nombre: "Plátano",
    etiquetaLista: "Plátano",
    imagen: "/images/copiloto/prod-platano.jpg",
    badge: "Ingreso Continuo · Plátano",
    chips: ["Cuidado con viento", "Salida de racimos", "Hojas sanas"],
    prioridadPorZona: { aucayacu: 3 },
    getEpocaSimple: () =>
      "El plátano da racimos todo el año cada mes (confirmar con el cliente cuántos racimos corta por semana o quincena).",
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada, cercaRio }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "Lluvia, viento y trochas cortadas golpean la venta de plátano"
        : "Platanal estable; cuidar limpieza de hojas y acceso",
      resumen:
        lluviaFuerte || lluviaModerada || cercaRio
          ? "Con aguaceros fuertes y viento, las plantas cargadas con racimo se tumban fácil si no tienen palo de apoyo. Y si la trocha se corta por lluvia o crecida de quebrada, el racimo madura en la chacra y se pierde."
          : "Con clima estable, el plátano mantiene buen corte semanal siempre que tenga salida al camino.",
      queMirar: [
        "Ver si las matas con racimo grande tienen horqueta o palo de apoyo para no caerse.",
        "Revisar que la vía de salida esté libre porque el plátano maduro no puede esperar días.",
        "Preguntar si corta hojas enfermas para que el racimo llene bien.",
      ],
    }),
  },
  {
    id: "habas",
    nombre: "Habas",
    etiquetaLista: "Habas",
    imagen: "/images/copiloto/prod-habas.jpg",
    badge: "Cultivo Andino · Habas",
    chips: ["Mancha en hoja", "Buen drenaje", "Grano o verde"],
    prioridadPorZona: { panao: 4 },
    getEpocaSimple: (mes) => {
      if (mes >= 10 || mes <= 2) {
        return "En esta época las habas suelen estar creciendo o floreando (confirmar si cosecha en verde o deja secar).";
      }
      return "Entre marzo y junio suele concentrarse la cosecha de habas en sierra (confirmar con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada, helada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "La lluvia seguida mancha la hoja y pudre la raíz del haba"
        : helada
        ? "El hielo fuerte o granizo quema la flor del haba"
        : "Condición favorable para el haba",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "Con tanta lluvia, aparecen manchas oscuras en hoja y tallo que tumban la flor y reducen el llenado de vainas."
          : "El haba aguanta mejor el frío leve que otros cultivos, salvo helada fuerte o granizada en floración.",
      queMirar: [
        "Revisar que el agua corra por los surcos sin quedar empozada al pie de la mata.",
        "Ver si las hojas bajas tienen manchas negras o ceniza.",
        "Confirmar fecha de venta (en verde sale antes; en grano seco espera hasta mayo-junio).",
      ],
    }),
  },
  {
    id: "frijol",
    nombre: "Frijol",
    etiquetaLista: "Frijol",
    imagen: "/images/copiloto/prod-frijol.jpg",
    badge: "Leguminosa · Frijol",
    chips: ["No tolera barro", "Vaina limpia", "Secado"],
    prioridadPorZona: { panao: 5 },
    getEpocaSimple: (mes) => {
      if (mes >= 10 || mes <= 2) {
        return "En esta época suele estar en crecimiento o floración (confirmar con el cliente fecha de cosecha).";
      }
      return "Suele estar cerca de cosecha o en descanso hasta nueva campaña (confirmar con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "El frijol sufre rápido si se empoza el agua o llueve en cosecha"
        : "Buen ambiente para el frijol",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "El frijol no aguanta terrenos encharcados: la planta se chupa y si llueve cuando la vaina está secando, el grano se mancha y paga menos."
          : "Sin exceso de lluvia, el frijol desarrolla bien y seca limpio.",
      queMirar: [
        "Confirmar que la chacra esté en tierra suelta o ladera que no junte agua.",
        "Preguntar dónde va a trillar y secar el frijol si sigue lloviendo.",
        "Revisar que no haya plagas comiendo la hoja nueva.",
      ],
    }),
  },
  {
    id: "pina",
    nombre: "Piña",
    etiquetaLista: "Piña",
    imagen: "/images/copiloto/prod-pina.jpg",
    badge: "Frutal de Selva · Piña",
    chips: ["Surcos altos", "Pudrición de raíz", "Salida a mercado"],
    prioridadPorZona: { aucayacu: 4 },
    getEpocaSimple: () =>
      "La piña tiene cosecha escalonada según cuándo sembró cada lote (confirmar con el cliente qué mes sale su lote principal).",
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "Lluvia intensa puede podrir la raíz y meter gusanillos en la piña"
        : "Piñal en condición estable",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "Con lluvias muy fuertes, si la piña queda en terreno plano sin camellones altos, el agua pudre la raíz y aparecen gusanillos por dentro (por fuera se ve sana, pero por dentro se pone negra)."
          : "Con drenaje limpio, la piña resiste bien la humedad normal de selva alta.",
      queMirar: [
        "Ver que la piña esté sembrada en camellones o surcos altos con zanja al costado.",
        "Revisar si hay plantas amarillas o frutos con puntos blandos (por dentro pueden ponerse negros).",
        "Confirmar si tiene comprador y camino transitable para sacar la fruta.",
      ],
    }),
  },
  {
    id: "maiz",
    nombre: "Maíz (Blanco / Amarillo)",
    etiquetaLista: "Maíz (Blanco / Amarillo)",
    imagen: "/images/copiloto/panao-agricola.jpg",
    badge: "Grano · Maíz",
    chips: ["Viento y acame", "Cogollero", "Secado de mazorca"],
    prioridadPorZona: { panao: 6, aucayacu: 5 },
    getEpocaSimple: (mes, zona) => {
      if (zona === "aucayacu") {
        return "En selva alta el maíz amarillo se siembra en campaña de lluvias o después de arroz (confirmar en qué semana está).";
      }
      return "En sierra el maíz blanco suele estar creciendo entre diciembre y febrero y cosechándose entre mayo y julio (confirmar con el cliente).";
    },
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "Lluvias seguidas: cuida la estabilidad de tus plantas"
        : "Maizal en desarrollo normal",
      resumen:
        lluviaFuerte || lluviaModerada
          ? "Con el suelo blando y el peso de las mazorcas, las cañas pueden inclinarse o caerse. Evita el exceso de agua para mantener el tallo firme."
          : "Clima favorable si mantienes buena limpieza de maleza y agua suficiente (riego interdiario si hay días secos).",
      queMirar: [
        "Revisa que la parte baja de la chacra no quede inundada y cierra el riego si llueve fuerte.",
        "Asegura un buen aporque al pie de la planta para que el tallo resista mejor el viento.",
        "Prepara un espacio bajo techo para secar tus mazorcas si sigue lloviendo.",
      ],
    }),
  },
  {
    id: "quinua",
    nombre: "Quinua",
    etiquetaLista: "Quinua",
    imagen: "/images/copiloto/morochucos-agricola.jpg",
    badge: "Grano Andino · Quinua",
    chips: ["Ojo con granizo", "Humedad en panoja", "Cosecha limpia"],
    prioridadPorZona: { morochucos: 2 },
    getEpocaSimple: (mes) => {
      if (mes >= 11 || mes <= 2) {
        return "En esta época la quinua suele estar creciendo o formando la panoja (confirmar etapa con el cliente).";
      }
      return "Entre marzo y mayo suele entrar a maduración y siega (confirmar fecha de venta).";
    },
    getAfectacionSimple: ({ lluviaFuerte, helada }) => ({
      titulo: helada || lluviaFuerte
        ? "El granizo y la mucha lluvia golpean la panoja de quinua"
        : "Quinua con buena resistencia al frío moderado",
      resumen:
        "La quinua aguanta mejor el frío leve que la papa, pero si cae granizo fuerte rompe el tallo y si llueve demasiado en cosecha se mancha el grano.",
      queMirar: [
        "Ver si la parcela tiene desagüe para que no se empoce el agua de lluvia.",
        "Preguntar si ya tiene comprador o acopio asegurado para la cosecha.",
        "Confirmar que las fechas de cuota vayan después de la siega y trilla.",
      ],
    }),
  },
  {
    id: "olluco",
    nombre: "Olluco",
    etiquetaLista: "Olluco",
    imagen: "/images/copiloto/panao-agricola.jpg",
    badge: "Tubérculo Andino · Olluco",
    chips: ["Zanjas limpias", "Cuidado pudrición", "Aporque"],
    prioridadPorZona: { panao: 7 },
    getEpocaSimple: () =>
      "En campaña de sierra suele crecer entre diciembre y marzo y cosecharse entre abril y junio (confirmar con el cliente).",
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada }) => ({
      titulo: lluviaFuerte || lluviaModerada
        ? "Evitar agua empozada para que no se pudra el olluco"
        : "Buen desarrollo en zona fresca",
      resumen:
        "Al igual que la papa, el olluco necesita tierra húmeda pero no encharcada; el exceso de barro pudre la raíz.",
      queMirar: [
        "Verificar zanjas de salida de agua en la chacra.",
        "Confirmar aporque y estado sano de las hojas.",
        "Alinear el pago del crédito con la cosecha.",
      ],
    }),
  },
  {
    id: "flor",
    nombre: "Flores (Flor Ilusión)",
    etiquetaLista: "Flores (Flor Ilusión)",
    imagen: "/images/copiloto/panao-agricola.jpg",
    badge: "Cultivo Delicado · Flores",
    chips: ["Malla o techo", "Salida diaria", "Cuidado con granizo"],
    prioridadPorZona: { panao: 8 },
    getEpocaSimple: () =>
      "Las flores se cortan por lotes durante el año según la fecha comercial (confirmar con el cliente cuándo corta).",
    getAfectacionSimple: ({ lluviaFuerte, lluviaModerada, helada }) => ({
      titulo: lluviaFuerte || lluviaModerada || helada
        ? "Cultivo muy frágil: lluvia fuerte o granizo malogra la flor al instante"
        : "Vigilar techo/malla y camino de salida",
      resumen:
        "La flor dañada por lluvia, viento o granizo no se puede vender. Además requiere salir rápido a mercado: si la carretera se corta, se pierde el lote.",
      queMirar: [
        "Ver si tiene invernadero, plástico o malla en buen estado (no roto).",
        "Confirmar transporte seguro y rápido a mercado.",
        "No sobreendeudar si cultiva a campo abierto sin protección.",
      ],
    }),
  },
  {
    id: "yuca",
    nombre: "Yuca",
    etiquetaLista: "Yuca",
    imagen: "/images/copiloto/aucayacu-agricola.jpg",
    badge: "Raíz de Selva · Yuca",
    chips: ["No inundar", "Terreno alto", "Cosecha rápida"],
    prioridadPorZona: { aucayacu: 6 },
    getEpocaSimple: () =>
      "La yuca tarda varios meses en engrosar y se saca según necesidad del mercado (confirmar edad de la planta).",
    getAfectacionSimple: ({ lluviaFuerte, cercaRio }) => ({
      titulo: lluviaFuerte || cercaRio
        ? "Si el río o lluvia inunda el yucal, la raíz se pudre rápido"
        : "Yuca en buena condición en terreno alto",
      resumen:
        "La yuca aguanta bien la lluvia normal si está en terreno suelto y alto, pero si queda bajo agua más de dos días la raíz se ablanda y se pierde.",
      queMirar: [
        "Verificar que el yucal no esté en zona baja inundable.",
        "Confirmar edad del cultivo y fecha de venta.",
        "Revisar acceso para sacar los sacos.",
      ],
    }),
  },
];

export function getProductosOrdenadosPorZona(zona: ZonaPilotoSlug): ProductoAgricolaInfo[] {
  return PRODUCTOS_AGRICOLAS_COPILOTO.filter(
    (p) => p.prioridadPorZona[zona] !== undefined
  ).sort(
    (a, b) => (a.prioridadPorZona[zona] ?? 99) - (b.prioridadPorZona[zona] ?? 99)
  );
}

export function getEtiquetaProductoEnZona(
  prod: ProductoAgricolaInfo,
  zona: ZonaPilotoSlug
): string {
  const rank = prod.prioridadPorZona[zona];
  const nombre =
    prod.id === "maiz" && zona === "aucayacu"
      ? "Maíz amarillo duro"
      : prod.id === "maiz" && zona === "panao"
      ? "Maíz blanco / amarillo"
      : prod.nombre;
  return rank === 1 ? `${nombre} (principal en la zona)` : nombre;
}

export function getProductoAgricolaById(id: string | null | undefined): ProductoAgricolaInfo | null {
  if (!id) return null;
  return PRODUCTOS_AGRICOLAS_COPILOTO.find((p) => p.id === id) || null;
}
