export interface DatoCuriosoLocalidad {
  sabiasQue: string;
  consejo: string;
}

const DATOS_POR_DISTRITO: Record<string, DatoCuriosoLocalidad> = {
  // PUNO
  "ayaviri-puno": {
    sabiasQue:
      "¿Sabías que Ayaviri es conocida como la Capital Ganadera del Perú y cuna de quesos tipo Paria muy buscados en el país?",
    consejo: "Los Andes te acompaña cuidando tu ganado, tu leche y tus reservas de avena.",
  },
  "asillo-puno": {
    sabiasQue:
      "¿Sabías que Asillo destaca en la cuenca de Azángaro por su producción de leche fresca, quesos artesanales y ganado Brown Swiss?",
    consejo: "Protege tus terneros y porongos del frío para sostener tu producción.",
  },
  "azangaro-puno": {
    sabiasQue:
      "¿Sabías que Azángaro es una de las principales cuencas lecheras y ganaderas del altiplano puneño?",
    consejo: "Guardar avena seca bajo techo evita gastos altos cuando cae la helada.",
  },
  "taraco-puno": {
    sabiasQue:
      "¿Sabías que cada jueves la feria de Taraco es uno de los puntos de encuentro más importantes del altiplano para el comercio de ganado?",
    consejo: "Si compras ganado en feria, dale abrigo los primeros días por el cambio de clima.",
  },
  "huancane-puno": {
    sabiasQue:
      "¿Sabías que en Huancané la ganadería vacuna y ovina se complementa con la siembra de avena y papa cerca al lago Titicaca?",
    consejo: "Mantener el corral sin barro cuida las pezuñas y la salud de tu ganado.",
  },
  "ilave-puno": {
    sabiasQue:
      "¿Sabías que Ilave es un eje clave aimara de crianza de vacunos, ovinos y alpacas en el sur de Puno?",
    consejo: "Un cobertizo seco protege a las crías del viento helado de la madrugada.",
  },
  "acora-puno": {
    sabiasQue:
      "¿Sabías que en Ácora las familias combinan la crianza de ganado con ferias de intercambio agrícola de papa y quinua?",
    consejo: "Cuidar tus zanjas antes de la lluvia protege tanto tu chacra como tu corral.",
  },
  "macusani-puno": {
    sabiasQue:
      "¿Sabías que Macusani (Carabaya) es reconocida como la Capital Alpaquera del Mundo por la finura de su fibra?",
    consejo: "Ten heno de avena guardado y abrigo seco para tus crías en madrugadas heladas.",
  },
  "puno-puno": {
    sabiasQue:
      "¿Sabías que el lago Titicaca ayuda a moderar el frío en las orillas de Puno, favoreciendo cultivos y ganado?",
    consejo: "Revisa los avisos semanales para cuidar tus animales y cultivos a tiempo.",
  },
  "juliaca-puno": {
    sabiasQue:
      "¿Sabías que Juliaca es el principal centro comercial y de acopio que conecta a productores de todo Puno con el sur del país?",
    consejo: "Prevé el estado de las vías antes de trasladar tu mercadería o ganado.",
  },
  "coata-puno": {
    sabiasQue:
      "¿Sabías que Coata es una zona tradicional de ganadería lechera y quesera muy cercana al lago Titicaca?",
    consejo: "Evita que tus vacas pasten en charcos estancados para prevenir la alicuya.",
  },
  "desaguadero-puno": {
    sabiasQue:
      "¿Sabías que Desaguadero es un corredor comercial y ganadero fronterizo de gran movimiento en el altiplano?",
    consejo: "Cuando llueve fuerte, cuida tus sacos y pagos digitales sin cargar efectivo.",
  },
  "yunguyo-puno": {
    sabiasQue:
      "¿Sabías que Yunguyo destaca por su producción de papa, habas, quinua y crianza familiar a orillas del Titicaca?",
    consejo: "El aporque oportuno protege tus cultivos de las madrugadas más frías.",
  },

  // CUSCO
  "sicuani-cusco": {
    sabiasQue:
      "¿Sabías que Sicuani y Canchis son un corredor clave del sur cusqueño por su mezcla de papa, maíz, ganado lechero y alpacas?",
    consejo: "Revisa tu aviso de heladas y lluvias para proteger tus cultivos y crías.",
  },
  "espinar-cusco": {
    sabiasQue:
      "¿Sabías que Espinar es una de las zonas altoandinas más importantes de Cusco en crianza de alpacas, ovinos y vacunos?",
    consejo: "Asegura cobertizo techado y reserva de avena seca para noches de helada.",
  },
  "santo-tomas-cusco": {
    sabiasQue:
      "¿Sabías que Santo Tomás (Chumbivilcas) tiene una fuerte tradición ganadera de vacunos, ovinos y alpacas en altura?",
    consejo: "Protege a las crías recién nacidas del viento frío y revisa caminos rurales.",
  },
  "anta-cusco": {
    sabiasQue:
      "¿Sabías que la pampa de Anta es una de las principales cuencas lecheras y paperas del Cusco?",
    consejo: "Orea la alfalfa antes de dársela al ganado para evitar problemas de panza.",
  },
  "urcos-cusco": {
    sabiasQue:
      "¿Sabías que Urcos y Quispicanchi destacan por la producción de maíz, papa, cuyes y ganado en valle interandino?",
    consejo: "Mantén limpias las acequias y zanjas alrededor de tu chacra o galpón.",
  },
  "cusco-cusco": {
    sabiasQue:
      "¿Sabías que San Sebastián y el valle del Cusco articulan productores de cuyes, lácteos, hortalizas y comercio local?",
    consejo: "En época de lluvias, protege tu almacén o galpón de la humedad del piso.",
  },

  // CAJAMARCA
  "cajamarca-cajamarca": {
    sabiasQue:
      "¿Sabías que Cajamarca es una de las cuencas lecheras y queseras más grandes del Perú, famosa por su queso mantecoso?",
    consejo: "Cuida la higiene del ordeño y la salida oportuna de tu leche cuando llueve.",
  },
  "bambamarca-cajamarca": {
    sabiasQue:
      "¿Sabías que Bambamarca destaca por su producción de leche, quesos artesanales, papa y ganado vacuno en sierra norte?",
    consejo: "Limpia tus zanjas de drenaje y protege tus pastos de la humedad excesiva.",
  },
  "chota-cajamarca": {
    sabiasQue:
      "¿Sabías que Chota combina ganadería vacuna y crianza de cuyes con siembra de papa, maíz y fríjol en sus valles?",
    consejo: "Nunca des alfalfa mojada por lluvia a tus cuyes o ganado; déjala orear antes.",
  },
  "cajabamba-cajamarca": {
    sabiasQue:
      "¿Sabías que Cajabamba es reconocida por sus valles productivos de papa, maíz, palta y crianza de cuyes y vacunos?",
    consejo: "Vigila las lluvias en quebradas y protege tus almacenes sobre tarimas.",
  },
  "cutervo-cajamarca": {
    sabiasQue:
      "¿Sabías que Cutervo produce ganado vacuno, papa y maíz en sus zonas altas, y café y frutas en sus valles?",
    consejo: "Prevé el traslado de tu cosecha si las lluvias complican las trochas rurales.",
  },
  "jaen-cajamarca": {
    sabiasQue:
      "¿Sabías que Jaén es un eje clave de selva alta del norte peruano por su café, arroz, cacao, frutas y crianza familiar?",
    consejo: "Revisa techos y drenajes antes de lluvias intensas para cuidar tu cosecha o galpón.",
  },

  // LAMBAYEQUE
  "chiclayo-lambayeque": {
    sabiasQue:
      "¿Sabías que Chiclayo es el corazón comercial y agroindustrial del norte, conectando valles de arroz, maíz y crianza?",
    consejo: "En días de calor o lluvia fuerte, cuida el agua limpia y ventilación de tu negocio o corral.",
  },
  "lambayeque-lambayeque": {
    sabiasQue:
      "¿Sabías que el valle de Lambayeque es uno de los mayores productores de arroz, maíz amarillo duro y fríjol del país?",
    consejo: "Vigila tus canales de riego y almacena tus granos secos sobre tarimas.",
  },
  "ferrenafe-lambayeque": {
    sabiasQue:
      "¿Sabías que Ferreñafe destaca por sus arrozales, menestras y crianza de porcinos, aves y vacunos?",
    consejo: "Mantén sombra y agua fresca para tus animales en las horas de mayor sol.",
  },
  "motupe-lambayeque": {
    sabiasQue:
      "¿Sabías que Motupe es famoso en todo el norte por su producción de frutas, limón, maíz y crianza caprina y porcina?",
    consejo: "Cuida los corrales cerca de quebradas secas ante posibles lluvias de temporada.",
  },
  "olmos-lambayeque": {
    sabiasQue:
      "¿Sabías que Olmos destaca por su gran actividad agrícola y crianza de caprinos, porcinos y vacunos en bosque seco?",
    consejo: "Asegura puntos de agua limpia y sombra suficiente para tus animales.",
  },

  // JUNÍN
  "huancayo-junin": {
    sabiasQue:
      "¿Sabías que Huancayo y el Valle del Mantaro son una de las mayores despensas de papa, maíz, cuyes y lácteos del centro?",
    consejo: "Orea bien la alfalfa bajo techo antes de alimentar a tus cuyes o vacas.",
  },
  "concepcion-junin": {
    sabiasQue:
      "¿Sabías que Concepción es reconocida en el Valle del Mantaro por su alta producción lechera, quesos y crianza de cuyes?",
    consejo: "Protege tus pastos y galpones de las heladas y lluvias de temporada.",
  },
  "jauja-junin": {
    sabiasQue:
      "¿Sabías que Jauja destaca por su producción de papa, cebada, maíz amiláceo, habas y ganadería ovina y vacuna?",
    consejo: "Sube tierra al pie de la planta (aporque) para cuidar tu cultivo del frío.",
  },
  "tarma-junin": {
    sabiasQue:
      "¿Sabías que Tarma, la Perla de los Andes, produce papa, hortalizas, flores y crianza de cuyes y vacunos todo el año?",
    consejo: "Revisa drenajes en laderas y protege tus camas de cultivo ante lluvias fuertes.",
  },
  "chupaca-junin": {
    sabiasQue:
      "¿Sabías que Chupaca es un importante centro productor de leche, quesos, hortalizas y animales menores del Mantaro?",
    consejo: "Guarda tus fardos y sacos de alimento sobre maderas para evitar hongos.",
  },
  "junin-junin": {
    sabiasQue:
      "¿Sabías que la meseta de Junín (a más de 4,100 m) es tierra tradicional de ovinos, alpacas y crianza en puna?",
    consejo: "Resguarda siempre a las crías bajo cobertizo seco en las noches de helada.",
  },
  "chanchamayo-junin": {
    sabiasQue:
      "¿Sabías que Chanchamayo es capital cafetalera y frutícola de selva central, con gran producción de plátano, cacao y piña?",
    consejo: "Limpia drenajes en tu chacra y cuida los caminos si llueve seguido.",
  },

  // PASCO
  "chaupimarca-pasco": {
    sabiasQue:
      "¿Sabías que las alturas de Pasco concentran extensos pastizales naturales para la crianza de ovinos, alpacas y vacunos?",
    consejo: "Ten reserva de heno de avena y cobertizo cerrado contra el viento helado.",
  },
  "yanahuanca-pasco": {
    sabiasQue:
      "¿Sabías que Yanahuanca (Daniel Alcides Carrión) combina papa nativa y maíz en quebrada con ganadería ovina y vacuna?",
    consejo: "Vigila el clima de madrugada para cuidar brotes tiernos y crías.",
  },
  "oxapampa-pasco": {
    sabiasQue:
      "¿Sabías que Oxapampa es famosa por sus quesos, mantequilla y ganadería lechera en plena selva alta?",
    consejo: "Mantén secos los pisos de ordeño y protege tus pasturas en días de lluvia.",
  },
  "villa-rica-pasco": {
    sabiasQue:
      "¿Sabías que Villa Rica es reconocida mundialmente por su café de altura, frutas de selva alta y ganadería familiar?",
    consejo: "Revisa zanjas de ladera y techos antes de lluvias intensas.",
  },
};

export function getDatoCuriosoLocalidad(
  distritoId: string,
  distritoNombre: string,
  departamento: string
): DatoCuriosoLocalidad {
  if (DATOS_POR_DISTRITO[distritoId]) {
    return DATOS_POR_DISTRITO[distritoId]!;
  }
  const nombreLimpio = distritoNombre.split(" (")[0];
  return {
    sabiasQue: `¿Sabías que ${nombreLimpio} (${departamento}) es una zona clave para la producción local y el trabajo familiar en campo?`,
    consejo: "Los Andes te acompaña cuidando tu campaña con avisos simples de clima.",
  };
}
