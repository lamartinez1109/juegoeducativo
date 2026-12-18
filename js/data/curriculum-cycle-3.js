import { buildGradeAreaChallenges } from "./curriculum-cycle-1.js";
const G6_MAT = [
  [
    "diques_flotantes",
    "Porcentajes y consumo responsable",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Ahorro por Riego por Goteo",
    "Modernizamos una finca mendocina reemplazando el riego a manto por riego por goteo tecnificado.",
    "Si la finca gastaba 2.000 litros diarios y el riego por goteo reduce el consumo en un 40%, \xBFcu\xE1ntos litros AHORRA por d\xEDa?",
    ["400 litros", "800 litros", "1.200 litros"],
    1,
    "Ventana para aprender: El 10% de 2.000 es 200. Por lo tanto, el 40% equivale a 4 \xD7 200 = 800 litros ahorrados cada d\xEDa.",
    "\xA1800 litros diarios preservados para el oasis!",
    "Calculen cu\xE1ntos litros sigue utilizando efectivamente la finca (2.000 - 800).",
    { kind: "stats", items: ["100% = 2.000 L", "10% = 200 L", "40% = \xBF?"], caption: "Calcul\xE1 primero el 10% y multiplic\xE1 por 4" }
  ],
  [
    "oasis_esmeralda",
    "Fracciones y razones en mezclas",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Proporci\xF3n de Tierra y Compost",
    "Preparamos sustrato f\xE9rtil mezclando 3 partes de tierra com\xFAn por cada 2 partes de compost org\xE1nico.",
    "Si queremos preparar 25 baldes de mezcla manteniendo la misma raz\xF3n (3:2), \xBFcu\xE1ntos baldes ser\xE1n de compost?",
    ["10 baldes de compost", "15 baldes de compost", "5 baldes de compost"],
    0,
    "Ventana para aprender: Cada grupo completo suma 3 + 2 = 5 baldes. Como 25 \xF7 5 = 5 grupos, de compost necesitamos 5 \xD7 2 = 10 baldes.",
    "\xA1Excelente c\xE1lculo proporcional!",
    "Verifiquen cu\xE1ntos baldes son de tierra (5 \xD7 3 = 15) y sumen 15 + 10."
  ],
  [
    "cordillera_cristal",
    "\xC1rea de tri\xE1ngulos y paralelogramos",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Velas Triangulares E\xF3licas",
    "Calculamos la superficie de tela reciclada de un tri\xE1ngulo de 8 m de base y 5 m de altura.",
    "\xBFCu\xE1l es el \xE1rea del tri\xE1ngulo (base \xD7 altura \xF7 2)?",
    ["40 m\xB2", "20 m\xB2", "13 m\xB2"],
    1,
    "Ventana para aprender: Un tri\xE1ngulo ocupa exactamente la mitad de un rect\xE1ngulo de igual base y altura: (8 \xD7 5) \xF7 2 = 40 \xF7 2 = 20 m\xB2.",
    "\xA1F\xF3rmula del \xE1rea triangular dominada!",
    "Expliquen por qu\xE9 se divide por 2."
  ],
  [
    "desierto_secano",
    "Descuentos y recargos en porcentaje",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Compra Comunitaria de Fruta",
    "Una caja de manzanas del Valle de Uco cuesta $4.000, pero por compra comunitaria tiene un 25% de descuento.",
    "\xBFCu\xE1l es el precio final que pagar\xE1 el grupo?",
    ["$3.000", "$3.750", "$1.000"],
    0,
    "Ventana para aprender: El 25% es la cuarta parte (1/4): 4.000 \xF7 4 = $1.000 de descuento. Pag\xE1s 4.000 - 1.000 = $3.000.",
    "\xA1Excelente c\xE1lculo comercial cotidiano!",
    "Calculen cu\xE1nto habr\xEDa sido con un 50% de descuento."
  ],
  [
    "oasis_esmeralda",
    "Potencias al cuadrado y al cubo",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Baldosas de la Plaza",
    "Un sector cuadrado de la plaza est\xE1 cubierto por 9 filas de 9 baldosas cada una.",
    "\xBFC\xF3mo se expresa como potencia y cu\xE1ntas baldosas son en total?",
    ["9\xB2 = 81 baldosas", "9\xB2 = 18 baldosas", "2\u2079 = 512 baldosas"],
    0,
    'Ventana para aprender: 9\xB2 ("nueve al cuadrado") significa multiplicar 9 \xD7 9 = 81.',
    "\xA1Potenciaci\xF3n clara!",
    "Calculen cu\xE1nto es 5\xB2 y cu\xE1nto es 2\xB3."
  ],
  [
    "diques_flotantes",
    "Volumen de prismas rectangulares",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Cisterna de Reserva Escolar",
    "Construimos una cisterna rectangular de lluvia de 3 m de largo, 2 m de ancho y 1,5 m de alto.",
    "\xBFCu\xE1l es su volumen total en metros c\xFAbicos (m\xB3)?",
    ["6,5 m\xB3", "9 m\xB3", "12 m\xB3"],
    1,
    "Ventana para aprender: Volumen = largo \xD7 ancho \xD7 alto: 3 \xD7 2 = 6; y 6 \xD7 1,5 = 9 m\xB3 (equivalentes a 9.000 litros).",
    "\xA1C\xE1lculo de volumen perfecto!",
    "Recuerden que 1 m\xB3 equivale a 1.000 litros de agua."
  ],
  [
    "desierto_secano",
    "M\xEDnimo Com\xFAn M\xFAltiplo y M\xE1ximo Com\xFAn Divisor",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Armar Kits Escolares Iguales",
    "Tenemos 24 l\xE1pices y 36 cuadernos para repartir en la mayor cantidad de kits id\xE9nticos sin que sobre nada.",
    "\xBFCu\xE1l es el m\xE1ximo n\xFAmero de kits iguales que podemos armar?",
    ["6 kits", "12 kits", "24 kits"],
    1,
    "Ventana para aprender: Buscamos el MCD entre 24 y 36. Ambos son divisibles por 12 (24\xF712 = 2 l\xE1pices; 36\xF712 = 3 cuadernos por kit).",
    "\xA1MCD aplicado a un reparto exacto!",
    "Verifiquen qu\xE9 lleva cada uno de los 12 kits."
  ],
  [
    "cordillera_cristal",
    "Conversi\xF3n entre unidades de longitud",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Altitud del Paso de Monta\xF1a",
    "Un cartel marca que el refugio est\xE1 a 3,2 kil\xF3metros del mirador.",
    "\xBFA cu\xE1ntos metros equivalen 3,2 kil\xF3metros?",
    ["320 metros", "3.200 metros", "32.000 metros"],
    1,
    "Ventana para aprender: Como 1 km = 1.000 m, multiplicamos 3,2 \xD7 1.000 corriendo la coma 3 lugares a la derecha = 3.200 m.",
    "\xA1Conversi\xF3n m\xE9trica exacta!",
    "\xBFCu\xE1ntos kil\xF3metros son 4.500 metros?"
  ],
  [
    "oasis_esmeralda",
    "N\xFAmeros negativos en temperaturas andinas",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Term\xF3metro en Las Cuevas",
    "Al amanecer en alta monta\xF1a la temperatura es de -4\xB0C, y al mediod\xEDa sube 9\xB0C.",
    "\xBFCu\xE1l es la temperatura al mediod\xEDa?",
    ["+5\xB0C", "-13\xB0C", "+13\xB0C"],
    0,
    "Ventana para aprender: Desde -4 subimos 4 grados para llegar a 0\xB0C, y luego subimos los 5 grados restantes hasta +5\xB0C.",
    "\xA1Manejo impecable de n\xFAmeros enteros!",
    "\xBFQu\xE9 temperatura habr\xEDa si bajara 3\xB0C desde 0\xB0C?"
  ],
  [
    "diques_flotantes",
    "Lectura de gr\xE1ficos circulares",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Uso del Agua en el Hogar",
    "Un gr\xE1fico circular muestra el consumo dom\xE9stico: 50% en ba\xF1o/inodoro/ducha, 25% en lavado/limpieza y 25% en riego/cocina.",
    "Si una familia consume 400 litros diarios, \xBFcu\xE1ntos litros corresponden al 25% de lavado y limpieza?",
    ["200 litros", "100 litros", "50 litros"],
    1,
    "Ventana para aprender: El 25% representa un cuarto (1/4) del total: 400 \xF7 4 = 100 litros.",
    "\xA1Interpretaci\xF3n gr\xE1fica precisa!",
    "Piensen una medida r\xE1pida para reducir el 50% del ba\xF1o (ej. duchas cortas)."
  ]
];
const G6_LEN = [
  [
    "oasis_esmeralda",
    "Texto argumentativo: tesis y argumentos",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Defender el Arbolado P\xFAblico",
    "Leemos una carta de lectores defendiendo la preservaci\xF3n de los \xE1rboles y acequias urbanas.",
    "\xBFCu\xE1l es la funci\xF3n de la TESIS dentro de un texto argumentativo?",
    [
      "Es la idea o postura principal que el autor sostiene y defiende con razones",
      "Es una lista alfab\xE9tica de autores",
      "Es el n\xFAmero de p\xE1gina del libro"
    ],
    0,
    "Ventana para aprender: En la argumentaci\xF3n, la tesis expresa la opini\xF3n central y los argumentos aportan datos o ejemplos que la respaldan.",
    "\xA1Lectura cr\xEDtica argumentativa lograda!",
    "Formulen oralmente un argumento a favor de cuidar las acequias."
  ],
  [
    "diques_flotantes",
    "Cohesi\xF3n: pronombres y elipsis",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Evitar Repeticiones con Pronombres",
    'Leemos: "El ingeniero revis\xF3 las compuertas. \xC9l verific\xF3 que funcionaran bien".',
    '\xBFA qui\xE9n reemplaza el pronombre "\xC9l" en la segunda oraci\xF3n?',
    ["Al ingeniero", "A las compuertas", "Al agua"],
    0,
    "Ventana para aprender: Los pronombres (\xE9l, ella, lo, las, suyos) conectan oraciones retomando elementos ya nombrados sin repetirlos.",
    "\xA1Cohesi\xF3n pronominal clara!",
    'Reemplacen "las compuertas" por un pronombre: "\xC9l ___ verific\xF3". (las).'
  ],
  [
    "desierto_secano",
    "Cuento fant\xE1stico vs. cuento realista",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Misterio en las Lagunas",
    "En un relato realista un gu\xEDa recorre el secano; de repente, una piedra comienza a hablarle sobre el pasado.",
    "Cuando irrumpe un hecho inexplicable que rompe las leyes de la realidad cotidiana generando duda, estamos ante un:",
    ["Cuento fant\xE1stico", "Informe meteorol\xF3gico", "Recibo comercial"],
    0,
    "Ventana para aprender: El g\xE9nero fant\xE1stico parte de un mundo cotidiano cre\xEDble donde sucede algo sobrenatural o inexplicable.",
    "\xA1Clasificaci\xF3n literaria acertada!",
    "\xBFQu\xE9 elemento m\xE1gico aparece en nuestro propio juego Guardianes del Oasis?"
  ],
  [
    "cordillera_cristal",
    "Modificadores del sustantivo (MD y MI)",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Construcci\xF3n Sustantiva en Monta\xF1a",
    'Analizamos la frase: "El brillante cristal de la cordillera".',
    '\xBFQu\xE9 funci\xF3n cumple "de la cordillera" respecto al n\xFAcleo "cristal"?',
    ['Modificador Indirecto (encabezado por preposici\xF3n "de")', "Verbo conjugado", "Adverbio de tiempo"],
    0,
    'Ventana para aprender: "El" y "brillante" son modificadores directos (MD); "de la cordillera" necesita la preposici\xF3n "de", por eso es Modificador Indirecto (MI).',
    "\xA1Sintaxis dominada!",
    'Agreguen otro Modificador Directo (adjetivo) al sustantivo "monta\xF1a".'
  ],
  [
    "oasis_esmeralda",
    "Tilde diacr\xEDtica en monos\xEDlabos",
    "Comunicaci\xF3n",
    "Convivencia y Cuidado",
    "\xBFEl o \xC9l? \xBFTu o T\xFA?",
    "Dos palabras suenan igual pero significan cosas distintas seg\xFAn lleven tilde diacr\xEDtica.",
    "\xBFCu\xE1l de estas dos oraciones usa correctamente la tilde diacr\xEDtica?",
    [
      "\xC9l trajo el mapa para vos.",
      "El trajo \xE9l mapa para vos.",
      "\xC9l trajo \xE9l mapa para vos."
    ],
    0,
    'Ventana para aprender: "\xC9l" lleva tilde cuando es pronombre personal (persona); "el" va sin tilde cuando es art\xEDculo delante de un sustantivo (el mapa).',
    "\xA1Uso preciso de tilde diacr\xEDtica!",
    'Diferencien tambi\xE9n "t\xE9" (infusi\xF3n) de "te" (pronombre).'
  ],
  [
    "diques_flotantes",
    "Voz activa y voz pasiva",
    "Comunicaci\xF3n",
    "Energ\xEDas Renovables",
    "Titulares sobre Energ\xEDa Limpia",
    'Comparamos: "Los alumnos dise\xF1aron el panel solar" vs. "El panel solar fue dise\xF1ado por los alumnos".',
    "\xBFQu\xE9 logra la segunda oraci\xF3n (voz pasiva)?",
    [
      'Pone el foco principal en el objeto ("El panel solar") como sujeto paciente',
      "Cambia el tiempo al futuro lejano",
      "Elimina toda la informaci\xF3n del hecho"
    ],
    0,
    "Ventana para aprender: En voz pasiva (verbo ser + participio), el objeto pasa a ocupar el primer plano de la oraci\xF3n.",
    "\xA1Manejo estil\xEDstico de la oraci\xF3n!",
    'Transformen a voz pasiva: "La lluvia reg\xF3 los vi\xF1edos".'
  ],
  [
    "desierto_secano",
    "Biograf\xEDa y autobiograf\xEDa",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Historias de Vida en Cuyo",
    "Leemos dos textos: uno escrito en 3\xB0 persona sobre Liliana Bodoc y otro en 1\xB0 persona contado por una cient\xEDfica.",
    "\xBFEn qu\xE9 persona gramatical se narra una AUTOBIOGRAF\xCDA?",
    ["En primera persona (yo / nosotros), porque el autor cuenta su propia vida", "Siempre en segunda persona futura", "En tercera persona sin yo"],
    0,
    "Ventana para aprender: Auto-biograf\xEDa significa escrita por uno mismo (1\xB0 persona), a diferencia de la biograf\xEDa escrita sobre otro (3\xB0 persona).",
    "\xA1G\xE9nero discursivo diferenciado!",
    "Digan en voz alta una oraci\xF3n autobiogr\xE1fica de su primaria."
  ],
  [
    "cordillera_cristal",
    "Prefijos griegos y latinos (geo, hidro, bio)",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Descifrar Palabras Cient\xEDficas",
    "Nos encontramos con palabras nuevas: hidroel\xE9ctrica, geolog\xEDa, biodiversidad.",
    'Si "HIDRO" significa agua y "BIO" significa vida, \xBFqu\xE9 significa "GEO" en geograf\xEDa o geotermia?',
    ["Tierra / planeta Tierra", "Viento r\xE1pido", "Fuego artificial"],
    0,
    "Ventana para aprender: Conocer ra\xEDces griegas/latinas (hidro=agua, bio=vida, geo=tierra, foto=luz) ayuda a deducir vocabulario t\xE9cnico.",
    "\xA1Etimolog\xEDa \xFAtil para todas las materias!",
    '\xBFQu\xE9 significa entonces "fotovoltaico" o "fotos\xEDntesis" sabiendo que "foto" es luz?'
  ],
  [
    "oasis_esmeralda",
    "Entrevista period\xEDstica",
    "Trabajo con otros",
    "Cultura del Agua",
    "Preguntas al Tomero del Oasis",
    "Preparamos una entrevista escolar a un trabajador del riego mendocino.",
    "\xBFQu\xE9 tipo de preguntas enriquecen m\xE1s una entrevista?",
    [
      'Preguntas abiertas ("\xBFC\xF3mo...", "\xBFPor qu\xE9...") que invitan a explicar experiencias con detalle',
      'Preguntas que solo se responden con "S\xED" o "No"',
      "Preguntas sobre temas sin relaci\xF3n ni preparaci\xF3n"
    ],
    0,
    "Ventana para aprender: Preparar un cuestionario con preguntas abiertas y escuchar para repreguntar logra entrevistas valiosas.",
    "\xA1Periodismo escolar de calidad!",
    "Formulen juntos una pregunta abierta para el Guardi\xE1n del Agua."
  ],
  [
    "diques_flotantes",
    "Netiqueta y comunicaci\xF3n respetuosa en l\xEDnea",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Escribir en Foros y Chats Escolares",
    "Participamos en un aula virtual o chat grupal escolar.",
    "\xBFPor qu\xE9 en la comunicaci\xF3n escrita digital conviene evitar escribir todo en MAY\xDASCULAS sostenidas?",
    [
      "Porque en entornos digitales se interpreta como gritar y dificulta la lectura amable",
      "Porque borra el archivo autom\xE1ticamente",
      "Porque consume 10 veces m\xE1s agua"
    ],
    0,
    "Ventana para aprender: La netiqueta cuida el tono respetuoso cuando no vemos gestos ni escuchamos la voz de la otra persona.",
    "\xA1Ciudadan\xEDa digital respetuosa!",
    "Mencionen otra regla de buen trato en chats grupales escolares."
  ]
];
const G6_SOC = [
  [
    "oasis_esmeralda",
    "Organizaci\xF3n constitucional y Art. 41",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Derecho al Ambiente Sano",
    "La Constituci\xF3n Nacional (Art. 41) y la Constituci\xF3n de Mendoza garantizan derechos ambientales.",
    "Seg\xFAn nuestra Constituci\xF3n, \xBFqu\xE9 implica el derecho a un ambiente sano y equilibrado?",
    [
      "Que todos podemos disfrutarlo, pero tambi\xE9n tenemos el deber de preservarlo para las futuras generaciones",
      "Que solo el gobierno debe cuidar el agua y los ciudadanos no",
      "Que se pueden contaminar los r\xEDos pagando poco"
    ],
    0,
    "Ventana para aprender: El art\xEDculo 41 une derecho y deber: desarrollo sustentable hoy sin comprometer el futuro.",
    "\xA1Excelente formaci\xF3n constitucional!",
    "Debatan una acci\xF3n concreta de su curso para cuidar el ambiente escolar."
  ],
  [
    "diques_flotantes",
    "Organizaci\xF3n Nacional (1853\u20131880)",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "La Constituci\xF3n de 1853 y el Federalismo",
    "En 1853 las provincias argentinas acordaron reglas comunes bajo la forma de gobierno representativa, republicana y federal.",
    "\xBFQu\xE9 significa que la Argentina sea un Estado FEDERAL?",
    [
      "Que las provincias (como Mendoza) conservan su autonom\xEDa, constituci\xF3n y autoridades propias junto al gobierno nacional",
      "Que existe un solo rey vitalicio para todo el pa\xEDs",
      "Que las provincias no tienen escuelas ni leyes propias"
    ],
    0,
    "Ventana para aprender: El federalismo equilibra la unidad nacional con la autonom\xEDa de cada provincia y sus municipios.",
    "\xA1Federalismo comprendido!",
    "\xBFC\xF3mo se llama la autoridad local de un municipio o departamento? (Intendente/a y Concejo Deliberante)."
  ],
  [
    "desierto_secano",
    "Inmigraci\xF3n y transformaci\xF3n social (fines s. XIX)",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "El Ferrocarril y la Vitivinicultura Moderna",
    "En 1885 lleg\xF3 el ferrocarril a Mendoza transformando la econom\xEDa y trayendo miles de inmigrantes italianos, espa\xF1oles y de otros pa\xEDses.",
    "\xBFQu\xE9 cambi\xF3 principalmente con la llegada del ferrocarril y la inmigraci\xF3n a Mendoza?",
    [
      "Se expandieron los vi\xF1edos, bodegas y canales conectando productos cuyanos con Buenos Aires y el mundo",
      "Desaparecieron todas las acequias",
      "Se dej\xF3 de cultivar vid y olivo"
    ],
    0,
    "Ventana para aprender: El tren redujo semanas de viaje en carreta a horas, impulsando la agroindustria vitivin\xEDcola y nuevas costumbres.",
    "\xA1Historia socioecon\xF3mica clara!",
    "Nombren apellidos, comidas o tradiciones de origen inmigrante presentes en Mendoza."
  ],
  [
    "cordillera_cristal",
    "Am\xE9rica Latina y el Mercosur",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Mendoza en el Corredor Bioce\xE1nico",
    "Nuestra provincia conecta el Atl\xE1ntico con los puertos chilenos sobre el Pac\xEDfico.",
    "\xBFPara qu\xE9 se cre\xF3 el bloque regional del MERCOSUR que integra la Argentina con pa\xEDses vecinos?",
    [
      "Para fortalecer la integraci\xF3n econ\xF3mica, cultural, educativa y la libre circulaci\xF3n entre pa\xEDses sudamericanos",
      "Para construir murallas que impidan comerciar",
      "Para cambiar de idioma oficial al lat\xEDn"
    ],
    0,
    "Ventana para aprender: Cooperar con pa\xEDses hermanos facilita proyectos ambientales, culturales, de infraestructura y comercio.",
    "\xA1Visi\xF3n regional integrada!",
    "\xBFQu\xE9 pa\xEDses son miembros plenos del Mercosur? (Argentina, Brasil, Paraguay, Uruguay, Bolivia)."
  ],
  [
    "oasis_esmeralda",
    "Consumo responsable y publicidad",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Mirar M\xE1s All\xE1 del Anuncio",
    "Una publicidad promete felicidad inmediata comprando un producto ultraprocesado o un juguete que se rompe r\xE1pido.",
    "\xBFQu\xE9 pregunta cr\xEDtica se hace un consumidor responsable antes de comprar algo?",
    [
      "\xBFRealmente lo necesito, es saludable/durable y qu\xE9 impacto ambiental tiene su envase?",
      "\xBFTiene el color m\xE1s brillante del comercial?",
      "\xBFCu\xE1nto m\xE1s caro sea mejor?"
    ],
    0,
    "Ventana para aprender: Analizar necesidades reales, etiquetas nutricionales y durabilidad nos protege del consumismo.",
    "\xA1Pensamiento cr\xEDtico frente al consumo!",
    "Revisen qu\xE9 indican los oct\xF3gonos negros en los envases de alimentos."
  ],
  [
    "diques_flotantes",
    "Problem\xE1ticas ambientales regionales",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Sequ\xEDa Nival y Cambio Clim\xE1tico",
    "En los \xFAltimos a\xF1os cayeron menores nevadas en la Cordillera, reduciendo el caudal de los r\xEDos cuyanos.",
    "Ante la escasez h\xEDdrica estructural en Mendoza, \xBFqu\xE9 combinaci\xF3n de acciones resulta m\xE1s justa y efectiva?",
    [
      "Tecnificar el riego agr\xEDcola, reparar p\xE9rdidas en red urbana y fomentar cultura diaria del ahorro",
      "Aumentar el derroche llenando piletas cada semana",
      "Dejar de medir el consumo en industrias y ciudades"
    ],
    0,
    "Ventana para aprender: Como la crisis h\xEDdrica afecta a toda la cuenca, requiere tanto inversi\xF3n t\xE9cnica como compromiso ciudadano.",
    "\xA1Compromiso h\xEDdrico mendocino!",
    "Propongan una acci\xF3n concreta para ahorrar agua en su barrio."
  ],
  [
    "desierto_secano",
    "Derechos Humanos y Convenci\xF3n de Derechos del Ni\xF1o",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Derechos Universales",
    "Todos los ni\xF1os, ni\xF1as y adolescentes tienen derechos reconocidos por leyes nacionales e internacionales.",
    "\xBFQu\xE9 caracter\xEDstica clave tienen los Derechos Humanos (incluidos los derechos de ni\xF1as y ni\xF1os)?",
    [
      "Son universales, inalienables e iguales para todas las personas sin discriminaci\xF3n",
      "Valen solo para quienes viven en capitales",
      "Se pueden perder si alguien saca mala nota"
    ],
    0,
    "Ventana para aprender: Educaci\xF3n, salud, identidad, juego y protecci\xF3n contra el trabajo infantil son derechos irrenunciables.",
    "\xA1Formaci\xF3n \xE9tica s\xF3lida!",
    "Mencionen tres derechos fundamentales de ni\xF1os y ni\xF1as."
  ],
  [
    "cordillera_cristal",
    "Espacios rurales y agroindustrias de Mendoza",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Diversidad Productiva Provincial",
    "Cada zona de Mendoza tiene especialidades productivas seg\xFAn su clima y altura.",
    "\xBFEn qu\xE9 se destaca especialmente el Oasis Sur (San Rafael y General Alvear) y el Valle de Uco?",
    [
      "Fruticultura (ciruela, durazno, cereza, manzana), nogales, hortalizas y vitivinicultura de altura",
      "Pesca oce\xE1nica de ballenas",
      "Cultivo de selva tropical de bananos"
    ],
    0,
    "Ventana para aprender: Los veranos luminosos, noches frescas y el riego cordillerano favorecen frutas finas, hortalizas y vides de alta calidad.",
    "\xA1Geograf\xEDa econ\xF3mica mendocina!",
    "\xBFQu\xE9 fruta o verdura de estaci\xF3n disfrutan en casa?"
  ],
  [
    "oasis_esmeralda",
    "Seguridad vial: factores de riesgo y prevenci\xF3n",
    "Pensamiento Cr\xEDtico",
    "Educaci\xF3n Vial",
    "Responsabilidad Vial Compartida",
    "Analizamos estad\xEDsticas de siniestros viales evitables en zonas urbanas.",
    "\xBFCu\xE1l de estas conductas aumenta gravemente el riesgo de siniestros viales?",
    [
      "Usar el celular al conducir o caminar distra\xEDdo y exceder las velocidades permitidas",
      "Respetar la senda peatonal y la luz roja",
      "Mantener frenos y luces en buen estado"
    ],
    0,
    "Ventana para aprender: La distracci\xF3n con pantallas y el exceso de velocidad reducen el tiempo de reacci\xF3n ante imprevistos.",
    "\xA1Conciencia vial ciudadana!",
    "Recuerden guardar auriculares o celular al cruzar calles."
  ],
  [
    "diques_flotantes",
    "Convivencia y prevenci\xF3n del ciberacoso",
    "Trabajo con otros",
    "Ciudadan\xEDa Digital",
    "No Ser C\xF3mplice en Redes",
    "En un grupo digital alguien comparte una foto burlona de un compa\xF1ero sin su permiso.",
    "\xBFQu\xE9 actitud responsable corta la cadena de violencia digital (ciberacoso)?",
    [
      "No reenviar, apoyar al compa\xF1ero afectado, rechazar la burla y pedir ayuda a un adulto/docente",
      "Reenviar con risas a otros grupos",
      "Hacer capturas para seguir molestando"
    ],
    0,
    "Ventana para aprender: Difundir burlas multiplica el da\xF1o; frenar la cadena y acompa\xF1ar protege la dignidad de todos.",
    "\xA1Guardi\xE1n de la convivencia digital!",
    "Piensen antes de publicar: \xBFesta imagen respeta a quien aparece?"
  ]
];
const G6_NAT = [
  [
    "cordillera_cristal",
    "Circuitos el\xE9ctricos simples",
    "Aprender a Aprender",
    "Energ\xEDas Renovables",
    "Circuito del Faro Andino",
    "Para encender la baliza solar de la Cordillera necesitamos cerrar correctamente el circuito el\xE9ctrico.",
    "En un circuito simple con fuente, cables, interruptor y l\xE1mpara, \xBFqu\xE9 ocurre si el interruptor est\xE1 ABIERTO?",
    [
      "La corriente no circula y la l\xE1mpara permanece apagada",
      "La l\xE1mpara brilla el doble de fuerte",
      "Los electrones saltan por el aire sin cable"
    ],
    0,
    "Ventana para aprender: La electricidad necesita un camino cerrado continuo para circular; abrir el interruptor interrumpe el circuito.",
    "\xA1Circuito el\xE9ctrico comprendido!",
    "Nombren un material conductor (cobre) y uno aislante (pl\xE1stico del cable).",
    { kind: "circuit", items: ["\u2600\uFE0F Fuente", "\u{1F50C} Cable", "\u{1F513} Abierto", "\u{1F4A1} \xBF?"], caption: "Un camino abierto detiene la corriente el\xE9ctrica" }
  ],
  [
    "desierto_secano",
    "Redes tr\xF3ficas del desierto cuyano",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Productores y Consumidores en el Monte",
    "Analizamos qui\xE9n se alimenta de qui\xE9n en la reserva natural del secano mendocino.",
    "En la cadena jarilla -> liebre mara -> puma -> hongos/bacterias, \xBFqu\xE9 rol cumple la JARILLA?",
    ["Productor (fabrica su propio alimento por fotos\xEDntesis)", "Consumidor terciario", "Descomponedor"],
    0,
    "Ventana para aprender: Las plantas son productores porque captan energ\xEDa solar; herb\xEDvoros como la mara son consumidores primarios.",
    "\xA1Red tr\xF3fica cuyana clara!",
    "\xBFQu\xE9 ocurrir\xEDa con toda la red tr\xF3fica si desaparecieran las plantas productoras?"
  ],
  [
    "oasis_esmeralda",
    "Fuentes de energ\xEDa renovables y no renovables",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "Fuentes que no se Agotan",
    "Comparamos el carb\xF3n y el petr\xF3leo con la radiaci\xF3n solar y el viento andino.",
    "\xBFCu\xE1l de estas fuentes es RENOVABLE y genera m\xEDnima emisi\xF3n contaminante?",
    ["Energ\xEDa solar fotovoltaica y energ\xEDa e\xF3lica", "Petr\xF3leo refinado", "Carb\xF3n mineral"],
    0,
    "Ventana para aprender: Los combustibles f\xF3siles tardan millones de a\xF1os en formarse y emiten gases de efecto invernadero; sol y viento se renuevan continuamente.",
    "\xA1Transici\xF3n energ\xE9tica comprendida!",
    "\xBFQu\xE9 otra energ\xEDa renovable usa Mendoza aprovechando sus r\xEDos? (Hidroel\xE9ctrica)."
  ],
  [
    "diques_flotantes",
    "Circuitos en serie y en paralelo",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Luces de la Escuela Conectadas",
    "En un aula, si se quema una lamparita, las dem\xE1s siguen encendidas normalmente.",
    "\xBFC\xF3mo est\xE1n conectadas las l\xE1mparas de una casa o escuela para funcionar independientes?",
    ["En paralelo", "En serie \xFAnica", "Sin cables"],
    0,
    "Ventana para aprender: En un circuito en serie, si se corta una l\xE1mpara se apagan todas; en paralelo cada rama conserva su propio camino cerrado.",
    "\xA1Ingenier\xEDa el\xE9ctrica de primer nivel!",
    "Comparen las luces antiguas de arbolito (serie) con la instalaci\xF3n de su casa (paralelo)."
  ],
  [
    "oasis_esmeralda",
    "La c\xE9lula como unidad de vida",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Bajo la Lupa del Microscopio",
    "Observamos hojas de elodea y tejidos animales al microscopio escolar.",
    "\xBFQu\xE9 parte protege y distingue a la c\xE9lula VEGETAL d\xE1ndole forma r\xEDgida, adem\xE1s de tener cloroplastos?",
    ["La pared celular (y cloroplastos para fotos\xEDntesis)", "Un esqueleto de metal", "Un coraz\xF3n microsc\xF3pico"],
    0,
    "Ventana para aprender: Tanto c\xE9lulas animales como vegetales tienen membrana, citoplasma y n\xFAcleo; las vegetales suman pared celular r\xEDgida y cloroplastos.",
    "\xA1Biolog\xEDa celular comprendida!",
    "\xBFPara qu\xE9 sirven los cloroplastos verdes en las plantas? (Para realizar fotos\xEDntesis)."
  ],
  [
    "cordillera_cristal",
    "La atm\xF3sfera: capas e importancia",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Escudo Invisible de la Tierra",
    "Desde la cumbre observamos el cielo azul y estudiamos los gases que rodean el planeta.",
    "\xBFQu\xE9 funci\xF3n vital cumple la capa de ozono presente en la estrat\xF3sfera?",
    [
      "Filtra gran parte de la radiaci\xF3n ultravioleta (UV) da\xF1ina del Sol",
      "Congela todos los oc\xE9anos",
      "Impide el vuelo de las aves"
    ],
    0,
    "Ventana para aprender: La atm\xF3sfera regula la temperatura terrestre, aporta ox\xEDgeno/CO2 y con la capa de ozono nos protege de rayos UV.",
    "\xA1Ciencia atmosf\xE9rica superada!",
    "\xBFEn qu\xE9 capa ocurren las lluvias, vientos y nubes? (En la trop\xF3sfera, la m\xE1s cercana al suelo)."
  ],
  [
    "desierto_secano",
    "Cambios f\xEDsicos vs. cambios qu\xEDmicos",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Transformaciones de la Materia",
    "Comparamos derretir un cubo de hielo con quemar un papel en una experiencia controlada.",
    "\xBFCu\xE1l de estos procesos es un CAMBIO QU\xCDMICO porque forma sustancias nuevas irreversibles?",
    ["La oxidaci\xF3n de un clavo o la combusti\xF3n de madera en cenizas", "Derretir hielo en agua l\xEDquida", "Doblar una hoja de papel"],
    0,
    "Ventana para aprender: En los cambios f\xEDsicos (fundir hielo, cortar papel) la sustancia sigue siendo la misma; en los qu\xEDmicos cambia su composici\xF3n.",
    "\xA1Distinci\xF3n f\xEDsico-qu\xEDmica impecable!",
    "\xBFCocinar un huevo es un cambio f\xEDsico o qu\xEDmico? (Qu\xEDmico)."
  ],
  [
    "diques_flotantes",
    "Prevenci\xF3n de enfermedades y vacunas",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Escudo del Sistema Inmunitario",
    "Revisamos el calendario nacional de vacunaci\xF3n y la higiene alimentaria.",
    "\xBFC\xF3mo protegen las vacunas a nuestro organismo y a toda la comunidad?",
    [
      "Entrenan al sistema inmunitario para reconocer defensas contra virus o bacterias antes de enfermar grave",
      "Reemplazan por completo la necesidad de comer frutas",
      "Solo sirven para medir la fiebre"
    ],
    0,
    "Ventana para aprender: Las vacunas generan memoria inmunol\xF3gica segura y reducen contagios colectivos.",
    "\xA1Salud p\xFAblica comprendida!",
    "Recuerden lavarse las manos antes de cocinar o comer."
  ],
  [
    "oasis_esmeralda",
    "Reproducci\xF3n en plantas: polinizaci\xF3n",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Abejas Guardianas del Frutal",
    "En primavera, los durazneros y almendros de Mendoza se llenan de flores y abejas.",
    "\xBFPor qu\xE9 las abejas y otros polinizadores son indispensables para producir frutas y semillas?",
    [
      "Porque transportan el polen entre flores permitiendo la fecundaci\xF3n y el desarrollo de frutos",
      "Porque se comen las ra\xEDces de los \xE1rboles",
      "Porque tapan el sol con sus alas"
    ],
    0,
    "Ventana para aprender: Sin polinizadores nativos y abejas, la mayor\xEDa de los cultivos frutales y plantas con flor no podr\xEDan reproducirse.",
    "\xA1Defensor de los polinizadores!",
    "\xBFC\xF3mo ayudamos en el jard\xEDn a las abejas y mariposas? (Plantando flores nativas y evitando pesticidas da\xF1inos)."
  ],
  [
    "cordillera_cristal",
    "Sistema Solar y movimientos de la Tierra",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Estaciones del A\xF1o en el Sur",
    "Observamos c\xF3mo cambia la inclinaci\xF3n solar entre enero (verano) y julio (invierno) en Mendoza.",
    "\xBFQu\xE9 combina el planeta Tierra para producir las cuatro estaciones del a\xF1o?",
    [
      "Su movimiento de traslaci\xF3n alrededor del Sol junto con la inclinaci\xF3n de su eje terrestre",
      "Que la Luna tape el Sol todos los meses",
      "Que la Tierra gire cada d\xEDa al rev\xE9s"
    ],
    0,
    "Ventana para aprender: La traslaci\xF3n (365 d\xEDas) sumada a los 23,5\xB0 de inclinaci\xF3n del eje hace que cada hemisferio reciba distinta radiaci\xF3n seg\xFAn la \xE9poca.",
    "\xA1Astronom\xEDa escolar clara!",
    "Cuando en Mendoza es verano (diciembre-marzo), \xBFqu\xE9 estaci\xF3n es en el hemisferio norte? (Invierno)."
  ]
];
const G6_ART = [
  [
    "oasis_esmeralda",
    "Artes Visuales: composici\xF3n equilibrada",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Regla de los Tercios en Fotograf\xEDa",
    "Sacamos una foto del paisaje mendocino ubicando un \xE1lamo principal.",
    "Para lograr una composici\xF3n visual arm\xF3nica y din\xE1mica en pintura o fotograf\xEDa, \xBFd\xF3nde conviene situar el punto de inter\xE9s?",
    [
      "Cerca de las intersecciones de la regla de tercios (evitando dejar siempre todo pegado al borde)",
      "Cortado por la mitad fuera del cuadro",
      "Tapado por el dedo"
    ],
    0,
    "Ventana para aprender: Dividir mentalmente la imagen en 3\xD73 (regla de tercios) equilibra el objeto protagonista con el aire o paisaje alrededor.",
    "\xA1Ojo compositivo profesional!",
    "Prueben encuadrar mentalmente la ventana usando la regla de tercios."
  ],
  [
    "diques_flotantes",
    "M\xFAsica: ensamble instrumental y roles",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Melod\xEDa, Ritmo y Armon\xEDa",
    "Armamos un peque\xF1o conjunto escolar con flauta/voz, guitarra y caj\xF3n peruano o bombo.",
    "En ese ensamble, \xBFqu\xE9 instrumento aporta principalmente la base r\xEDtmica?",
    ["El bombo / caj\xF3n de percusi\xF3n", "La flauta dulce", "El silbato del \xE1rbitro"],
    0,
    "Ventana para aprender: En m\xFAsica, la percusi\xF3n sostiene la base r\xEDtmica, la guitarra/teclado acompa\xF1a arm\xF3nicamente y la voz o flauta lleva la melod\xEDa.",
    "\xA1Ensamble musical organizado!",
    "Hagan un ritmo simple de 2 tiempos en la mesa mientras alguien tararea."
  ],
  [
    "desierto_secano",
    "Artes Visuales: muralismo y mensaje comunitario",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Un Mural para la Escuela",
    "Planificamos un mural colectivo en una pared del patio escolar sobre la Cultura del Agua.",
    "\xBFQu\xE9 caracteriza al muralismo como expresi\xF3n art\xEDstica p\xFAblica?",
    [
      "Dialoga con la comunidad en espacios abiertos y comunica mensajes o historias colectivas a gran escala",
      "Se esconde dentro de una caja fuerte",
      "Solo usa hojas diminutas de 2 cm"
    ],
    0,
    "Ventana para aprender: El mural transforma paredes cotidianas en arte compartido accesible para todos los vecinos.",
    "\xA1Arte comunitario con sentido social!",
    "\xBFQu\xE9 imagen pondr\xEDan en el centro de un mural sobre Mendoza?"
  ],
  [
    "cordillera_cristal",
    "Teatro: puesta en escena e iluminaci\xF3n",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Clima Esc\xE9nico con Luz y Sonido",
    "Representamos la traves\xEDa de la cordillera en una escena nocturna de campamento.",
    "\xBFC\xF3mo podemos crear un clima de misterio o noche tranquila en escena usando recursos teatrales?",
    [
      "Con luz c\xE1lida tenue centrada en el fog\xF3n, movimientos lentos y sonidos suaves de viento",
      "Prendiendo todas las luces blancas y tocando bocinas fuertes",
      "Leyendo r\xE1pido sin pausas"
    ],
    0,
    "Ventana para aprender: La iluminaci\xF3n, la m\xFAsica incidental y el tempo corporal construyen la atm\xF3sfera emocional de la obra.",
    "\xA1Direcci\xF3n esc\xE9nica sensible!",
    "Imaginen qu\xE9 sonido har\xEDan con hojas o manos para simular el viento."
  ],
  [
    "oasis_esmeralda",
    "Danza: folklore argentino y creaci\xF3n libre",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Zapateo y Zarandeo con Estilo",
    "Comparamos danzas tradicionales de distintas provincias argentinas.",
    "\xBFQu\xE9 representan el zapateo y el zarandeo en danzas como el gato o la chacarera?",
    [
      "Un di\xE1logo r\xEDtmico y cort\xE9s de destreza, ritmo con los pies y dibujo de figuras con el pa\xF1uelo o falda",
      "Una carrera de velocidad en l\xEDnea recta",
      "Un saludo silencioso sin m\xFAsica"
    ],
    0,
    "Ventana para aprender: Cada paso responde musicalmente al comp\xE1s y al compa\xF1ero manteniendo conexi\xF3n visual.",
    "\xA1Folklore vivo valorado!",
    "Cuenten cu\xE1ntos compases dura una vuelta entera en sus ensayos."
  ],
  [
    "diques_flotantes",
    "Artes Visuales: escultura y equilibrio de pesos",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Escultura Cin\xE9tica con Reciclados",
    "Armamos m\xF3viles colgantes inspirados en Alexander Calder usando alambre y cart\xF3n pintado.",
    "\xBFQu\xE9 principio f\xEDsico-art\xEDstico debemos cuidar para que un m\xF3vil colgante flote armoniosamente?",
    [
      "Equilibrar los pesos y distancias de cada brazo como una balanza para que gire libre con la brisa",
      "Pegar todo apretado en un solo rinc\xF3n",
      "Sujetarlo con cemento al piso"
    ],
    0,
    "Ventana para aprender: La escultura cin\xE9tica integra equilibrio mec\xE1nico, color y movimiento real en el espacio.",
    "\xA1Arte y f\xEDsica en equilibrio!",
    "\xBFD\xF3nde ubicar\xEDan un m\xF3vil para que se mueva suavemente sin molestar?"
  ],
  [
    "desierto_secano",
    "M\xFAsica: m\xFAsica acad\xE9mica, popular y fusi\xF3n",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Paisajes Sonoros Digitales",
    "Grabamos sonidos reales del patio (p\xE1jaros, agua, viento, pasos) para crear una obra sonora.",
    '\xBFQu\xE9 es un "paisaje sonoro" (soundscape)?',
    [
      "La composici\xF3n o registro de todos los sonidos caracter\xEDsticos que identifican un ambiente o lugar",
      "Un cuadro pintado sin sonido alguno",
      "Un solo grito aislado"
    ],
    0,
    "Ventana para aprender: Cada lugar (acequia, ciudad, monta\xF1a) tiene su paisaje sonoro \xFAnico que educa la escucha atenta.",
    "\xA1O\xEDdo atento al entorno!",
    "Cierren los ojos 3 segundos y nombren 2 sonidos reales que escuchan ahora."
  ],
  [
    "cordillera_cristal",
    "Artes Visuales: monocrom\xEDa y policrom\xEDa",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Todos los Azules del Glaciar",
    "Pintamos un paisaje nevado usando exclusivamente variaciones claras y oscuras de azul m\xE1s blanco y negro.",
    "\xBFC\xF3mo se denomina una obra realizada con variaciones de un solo color?",
    ["Monocrom\xEDa", "Policrom\xEDa arco\xEDris", "Escultura sonora"],
    0,
    "Ventana para aprender: Mono (uno) + cromo (color) = monocrom\xEDa; poli + cromo = policrom\xEDa (muchos colores).",
    "\xA1Vocabulario visual preciso!",
    "\xBFQu\xE9 sensaci\xF3n transmite una pintura monocrom\xE1tica en azules?"
  ],
  [
    "oasis_esmeralda",
    "Teatro: t\xEDteres y objetos animados",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Dar Vida a un Objeto",
    "Usamos materiales reciclados para crear t\xEDteres que cuenten historias sobre alimentaci\xF3n saludable.",
    "\xBFCu\xE1l es la regla clave para que un t\xEDtere parezca vivo ante el p\xFAblico?",
    [
      "Mantener la mirada del t\xEDtere hacia donde act\xFAa/habla, respirar con su movimiento y sincronizar voz con gesto",
      "Esconder el t\xEDtere debajo del retablo todo el tiempo",
      "Dejarlo totalmente inm\xF3vil mientras habla el operador al costado"
    ],
    0,
    "Ventana para aprender: El foco de mirada del t\xEDtere y la pausa expresiva hacen que el espectador olvide al manipulador.",
    "\xA1Magia titiritera comprendida!",
    "Prueben saludar con la mano como si fuera un personaje curioso."
  ],
  [
    "diques_flotantes",
    "Arte digital y derechos de autor en im\xE1genes",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Usar Im\xE1genes con Licencia Libre",
    "Elegimos fotos o ilustraciones para la presentaci\xF3n escolar en la Chromebook.",
    "\xBFQu\xE9 pr\xE1ctica respeta a los artistas y creadores cuando usamos im\xE1genes de internet?",
    [
      "Buscar bancos con licencia libre (Creative Commons) y citar siempre el nombre del autor o fuente",
      "Borrar la firma del ilustrador para decir que la hicimos nosotros",
      "Usar cualquier foto privada sin permiso"
    ],
    0,
    "Ventana para aprender: Reconocer la autor\xEDa ajena y usar recursos libres fortalece la \xE9tica en el arte y en la cultura digital.",
    "\xA1\xC9tica art\xEDstica y digital ejemplar!",
    "Recuerden firmar con sus nombres sus propios dibujos e historias."
  ]
];
const G6_EFI = [
  [
    "oasis_esmeralda",
    "T\xE1ctica deportiva colectiva: ataque y defensa",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Transici\xF3n de Ataque a Defensa",
    "En un partido de h\xE1ndbol o b\xE1squet escolar perdemos la pelota en campo rival.",
    "\xBFQu\xE9 acci\xF3n t\xE1ctica colectiva conviene hacer de inmediato tras perder la posesi\xF3n?",
    [
      "Replegarse r\xE1pido hacia campo propio comunic\xE1ndose para cubrir espacios y evitar goles f\xE1ciles",
      "Quedarse quietos lamentando la jugada",
      "Ir todos juntos a un mismo rinc\xF3n dejando el arco vac\xEDo"
    ],
    0,
    "Ventana para aprender: La transici\xF3n ataque-defensa exige comunicaci\xF3n r\xE1pida, equilibrio posicional y compromiso de todo el equipo.",
    "\xA1Lectura t\xE1ctica colectiva!",
    "\xBFC\xF3mo se ayudan con la voz en la cancha sin gritar insultos?"
  ],
  [
    "diques_flotantes",
    "Alimentaci\xF3n equilibrada para la energ\xEDa f\xEDsica",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Combustible Natural Antes de Jugar",
    "El fin de semana tenemos un encuentro deportivo escolar por la ma\xF1ana.",
    "\xBFQu\xE9 desayuno aporta energ\xEDa sostenida saludable sin pesadez antes de hacer deporte?",
    [
      "Fruta fresca, pan integral o avena, l\xE1cteo o infusi\xF3n y agua",
      "Solo gaseosa fr\xEDa y papas fritas",
      "Salir totalmente en ayunas sin nada de agua"
    ],
    0,
    "Ventana para aprender: Carbohidratos complejos, frutas e hidrataci\xF3n brindan energ\xEDa estable para moverse y concentrarse.",
    "\xA1Nutrici\xF3n y rendimiento en armon\xEDa!",
    "Mencionen su desayuno saludable favorito."
  ],
  [
    "desierto_secano",
    "Capacidades condicionales: fuerza, resistencia, velocidad, flexibilidad",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Las 4 Capacidades F\xEDsicas",
    "Dise\xF1amos circuitos motores variados en la clase de Educaci\xF3n F\xEDsica.",
    "Si realizamos postas de estiramiento suave al final y carrera continua de 8 minutos antes, \xBFqu\xE9 capacidades entrenamos respectivamente?",
    [
      "Resistencia aer\xF3bica (en la carrera) y flexibilidad (al estirar)",
      "\xDAnicamente fuerza m\xE1xima con pesas",
      "Ninguna capacidad motriz"
    ],
    0,
    "Ventana para aprender: El entrenamiento escolar combina de modo seguro resistencia, velocidad, fuerza con peso propio y flexibilidad.",
    "\xA1Conocimiento del entrenamiento escolar!",
    "Prueben sentir la diferencia entre trotar suave y estirar."
  ],
  [
    "cordillera_cristal",
    "Acondicionamiento en altura y seguridad en salidas",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Caminata Segura en Monta\xF1a",
    "En una salida grupal a senderos del piedemonte hay tramos empinados.",
    "\xBFCu\xE1l es la conducta de grupo m\xE1s segura al ascender y descender un sendero?",
    [
      "Caminar al ritmo del grupo sin separarse, manteniendo l\xEDder adelante y cierre atr\xE1s",
      "Cada uno corre por atajos fuera del sendero",
      "Empujarse en las bajadas con piedras sueltas"
    ],
    0,
    "Ventana para aprender: Permanecer en el sendero y avanzar unidos al ritmo del compa\xF1ero que va m\xE1s tranquilo evita extrav\xEDos y ca\xEDdas.",
    "\xA1Seguridad colectiva en monta\xF1a!",
    "\xBFQu\xE9 calzado es m\xE1s seguro para caminar sobre tierra o piedras? (Zapatillas cerradas con buen agarre)."
  ],
  [
    "oasis_esmeralda",
    "Arbitraje escolar y autonom\xEDa en reglas",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Jugar sin \xC1rbitro Externo",
    "Organizamos partidos autoarbitrados durante el recreo o la clase.",
    "\xBFQu\xE9 acuerdo hace posible disfrutar un partido sin que haya un adulto dirigiendo cada jugada?",
    [
      "Respetar la palabra de quien cometi\xF3 falta, acordar previamente las reglas y resolver dudas con di\xE1logo",
      "Ganar discutiendo cada pelota cinco minutos",
      "Inventar reglas nuevas a favor propio a mitad del juego"
    ],
    0,
    "Ventana para aprender: El autoarbitraje desarrolla autonom\xEDa moral, honestidad deportiva y verdadera convivencia.",
    "\xA1Autonom\xEDa y honestidad deportiva!",
    "Acuerden 2 reglas claras antes de su pr\xF3ximo juego."
  ],
  [
    "diques_flotantes",
    "Deportes alternativos e inclusivos",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Adaptar Juegos para Todos",
    "Queremos que un compa\xF1ero con movilidad reducida o menor experiencia disfrute plenamente el partido.",
    "\xBFC\xF3mo puede el grupo adaptar un juego para garantizar participaci\xF3n real de todos?",
    [
      "Ajustando reglas, dimensiones o roles (ej. puntos extra cuando participa todo el equipo o zonas accesibles)",
      "Dejando al compa\xF1ero sentado mirando desde afuera",
      "Aumentando la violencia del juego"
    ],
    0,
    "Ventana para aprender: Adaptar reglas sin perder emoci\xF3n demuestra creatividad motriz e inclusi\xF3n real.",
    "\xA1Deporte verdaderamente inclusivo!",
    "Piensen c\xF3mo adaptar un juego cl\xE1sico del patio para hacerlo a\xFAn m\xE1s divertido e inclusivo."
  ],
  [
    "desierto_secano",
    "Frecuencia card\xEDaca y esfuerzo saludable",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Escuchar los Latidos del Coraz\xF3n",
    "Aprendemos a tomar nuestro pulso en el cuello o la mu\xF1eca en reposo y luego de jugar.",
    "\xBFPor qu\xE9 aumentan las pulsaciones por minuto cuando corremos r\xE1pido?",
    [
      "Porque el coraz\xF3n bombea m\xE1s sangre oxigenada hacia los m\xFAsculos que trabajan",
      "Porque el coraz\xF3n se cansa y deja de funcionar",
      "Porque disminuye el aire disponible en el patio"
    ],
    0,
    "Ventana para aprender: El coraz\xF3n es un m\xFAsculo inteligente que adapta su ritmo a la demanda de ox\xEDgeno del cuerpo.",
    "\xA1Fisiolog\xEDa del ejercicio clara!",
    "Apoyen dos dedos suave sobre la mu\xF1eca unos segundos para sentir su pulso tranquilo."
  ],
  [
    "cordillera_cristal",
    "Gimnasia expresiva y acrobacia segura",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Cuidar al Compa\xF1ero en Rolidos y Figuras",
    "Practicamos figuras grupales sencillas de equilibrio sobre colchonetas.",
    "\xBFCu\xE1l es la condici\xF3n indispensable antes de probar cualquier figura de equilibrio en grupo?",
    [
      "Superficie segura (colchoneta), comunicaci\xF3n clara y cuidar los apoyos sin cargar peso sobre zonas fr\xE1giles como cuello o espalda baja",
      "Hacerlo sobre baldosas duras sin avisar",
      "Soltar de golpe al compa\xF1ero mientras est\xE1 arriba"
    ],
    0,
    "Ventana para aprender: La confianza y la t\xE9cnica segura de apoyos y ayudas protegen a todo el equipo.",
    "\xA1Seguridad acrob\xE1tica escolar!",
    "Prueben coordinar una pose de equilibrio de pie d\xE1ndose apoyo firme de manos."
  ],
  [
    "oasis_esmeralda",
    "Recreaci\xF3n saludable y manejo del estr\xE9s",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Moverse para Sentirse Mejor",
    "Despu\xE9s de estudiar mucho tiempo sentado en la computadora, notamos tensi\xF3n en hombros y vista cansada.",
    "\xBFQu\xE9 efecto positivo produce moverse 20 a 30 minutos al aire libre?",
    [
      "Mejora el \xE1nimo, libera tensiones, oxigena el cerebro y ayuda a dormir mejor",
      "Empeora la memoria escolar",
      "Impide conversar con amigos"
    ],
    0,
    "Ventana para aprender: La actividad f\xEDsica regular beneficia tanto la salud f\xEDsica como el bienestar emocional y la atenci\xF3n.",
    "\xA1Bienestar integral cuerpo-mente!",
    "Hagan dos giros suaves de hombros hacia atr\xE1s ahora mismo."
  ],
  [
    "diques_flotantes",
    "Respeto corporal y l\xEDmites personales",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Contacto Seguro en el Deporte",
    "Algunos deportes de conjunto tienen roce f\xEDsico reglamentado, pero otros contactos est\xE1n prohibidos.",
    "\xBFCu\xE1l es la diferencia entre el roce deportivo legal y una falta antideportiva?",
    [
      "El roce legal disputa el bal\xF3n sin intenci\xF3n de da\xF1ar; empujar por la espalda, trabar o golpear pone en riesgo al compa\xF1ero",
      "Cualquier golpe vale si el \xE1rbitro mira para otro lado",
      "En el deporte escolar vale todo sin l\xEDmites"
    ],
    0,
    "Ventana para aprender: Cuidar la integridad f\xEDsica propia y del rival es la regla suprema de todo juego.",
    "\xA1Juego responsable y respetuoso!",
    "Digan por qu\xE9 pedir disculpas r\xE1pido tras un choque accidental mejora el partido."
  ]
];
const G6_ING = [
  [
    "oasis_esmeralda",
    "Past Simple (regular & irregular verbs)",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Yesterday at the Oasis",
    "Contamos en ingl\xE9s lo que hicimos en nuestra excursi\xF3n de ayer.",
    "Elige la oraci\xF3n correcta en tiempo pasado (Past Simple):",
    ["Yesterday we planted five native trees.", "Yesterday we planting five trees.", "Yesterday we plants five trees."],
    0,
    "Ventana para aprender: Los verbos regulares en pasado suman -ed (planted, visited, cleaned).",
    "Awesome past tense!",
    'Digan algo que hicieron ayer en ingl\xE9s: "Yesterday I played / studied / watched...".'
  ],
  [
    "diques_flotantes",
    "Going to (future eco-plans)",
    "Compromiso y Responsabilidad",
    "Energ\xEDas Renovables",
    "Our Future Eco-Project",
    "Planificamos en ingl\xE9s nuestro proyecto escolar para la pr\xF3xima semana.",
    'Completa el plan futuro: "Next week, our class ___ build a solar oven."',
    ["is going to", "went yesterday", "are go"],
    0,
    'Ventana para aprender: Usamos "am / is / are + going to + verbo" para expresar planes e intenciones futuras.',
    "Great eco-plan!",
    'Cuenten qu\xE9 van a hacer el fin de semana: "I am going to...".'
  ],
  [
    "desierto_secano",
    "Must / Mustn\u2019t for rules",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Natural Reserve Rules",
    "Traducimos el reglamento biling\xFCe de entrada a una reserva mendocina.",
    'Si el cartel dice "Visitors MUSTN\u2019T light fires in the forest", \xBFqu\xE9 proh\xEDbe?',
    ["Los visitantes no deben encender fuego en el bosque", "Los visitantes deben plantar flores", "Los visitantes pueden acampar en la copa"],
    0,
    'Ventana para aprender: MUST = obligaci\xF3n ("deben"); MUSTN\u2019T = prohibici\xF3n ("no deben").',
    "Safety rule mastered!",
    'Inventen otra regla escolar con "We must..." (ej. "We must save water").'
  ],
  [
    "cordillera_cristal",
    "Superlatives (-est / the most)",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "The Highest Peak in America",
    "Presentamos Mendoza en una gu\xEDa tur\xEDstica escolar en ingl\xE9s.",
    '\xBFC\xF3mo completamos correctamente: "Aconcagua is ___ mountain in the Americas"?',
    ["the highest", "higher than", "the more high"],
    0,
    "Ventana para aprender: Para destacar el extremo \xFAnico de un grupo usamos el superlativo: THE + adjetivo corto + -est (the highest).",
    "Top of the Andes!",
    'Digan cu\xE1l es "the biggest animal" o "the cleanest river" que conocen.'
  ],
  [
    "oasis_esmeralda",
    "Irregular verbs in past (went, saw, drank)",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Our Trip to Potrerillos",
    "Escribimos una postal contando una visita pasada al dique.",
    "\xBFCu\xE1l es el pasado irregular correcto de GO (ir) y SEE (ver)?",
    ["WENT and SAW", "GOED and SEED", "GOING and SEEING"],
    0,
    "Ventana para aprender: Algunos verbos frecuentes cambian su forma en pasado: go -> went, see -> saw, eat -> ate, drink -> drank.",
    "Irregular verbs unlocked!",
    'Completen juntos: "Last Sunday I went to ___ and I saw ___."'
  ],
  [
    "diques_flotantes",
    "Should / Shouldn\u2019t for advice",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Healthy Advice",
    "Un amigo tiene sue\xF1o en clase porque duerme muy tarde usando el tel\xE9fono.",
    "\xBFQu\xE9 consejo saludable en ingl\xE9s le dar\xEDas con SHOULD?",
    ["You should sleep eight hours and rest well.", "You should drink coffee at midnight.", "You shouldn\u2019t drink water."],
    0,
    'Ventana para aprender: SHOULD significa "deber\xEDas" (consejo positivo) y SHOULDN\u2019T significa "no deber\xEDas".',
    "Helpful advice!",
    'Den un buen consejo ambiental con "You should...".'
  ],
  [
    "desierto_secano",
    "Reading comprehension: recycling facts",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "Reduce, Reuse, Recycle",
    'Leemos: "Aluminum cans can be recycled forever and save 95% of energy compared to making new aluminum."',
    "Seg\xFAn el texto breve en ingl\xE9s, \xBFqu\xE9 porcentaje de energ\xEDa se ahorra al reciclar latas de aluminio?",
    ["95% of energy", "5% of energy", "50% of water"],
    0,
    'Ventana para aprender: Al leer en ingl\xE9s, busc\xE1 palabras clave y cifras: "save 95% of energy".',
    "Great reading skills!",
    "\xBFD\xF3nde conviene depositar latas limpias en el aula? (En residuos reciclables secos)."
  ],
  [
    "cordillera_cristal",
    "Question words (Who, Where, When, Why)",
    "Resoluci\xF3n de Problemas",
    "Ciudadan\xEDa Digital",
    "Asking Smart Questions",
    "Preparamos preguntas en ingl\xE9s para investigar fuentes de energ\xEDa.",
    'Si queremos preguntar "POR QU\xC9 es importante la energ\xEDa solar", \xBFcon qu\xE9 palabra empezamos?',
    ["WHY is solar energy important?", "WHO is solar energy?", "WHERE color is solar energy?"],
    0,
    "Ventana para aprender: WHO (qui\xE9n), WHERE (d\xF3nde), WHEN (cu\xE1ndo), WHY (por qu\xE9), WHAT (qu\xE9).",
    "Why? Because you mastered it!",
    'Hagan una pregunta corta empezando con "Where...?".'
  ],
  [
    "oasis_esmeralda",
    "Food chains & nature vocabulary",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Who Eats What?",
    "Relacionamos t\xE9rminos de Ciencias Naturales en ingl\xE9s.",
    '\xBFC\xF3mo llamamos en ingl\xE9s a los animales que solo comen plantas ("herb\xEDvoros")?',
    ["Herbivores (plant-eaters)", "Carnivores", "Rocks"],
    0,
    "Ventana para aprender: Herbivores eat plants; carnivores eat meat; omnivores eat both.",
    "Bilingual science pro!",
    "Clasifiquen al guanaco y al puma en ingl\xE9s (herbivore / carnivore)."
  ],
  [
    "diques_flotantes",
    "Writing a short email / invitation",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Invite Another Class!",
    "Escribimos una invitaci\xF3n en ingl\xE9s para la feria de ciencias.",
    "\xBFCu\xE1l es la despedida cordial m\xE1s apropiada al cerrar una invitaci\xF3n escolar en ingl\xE9s?",
    ["Best wishes / See you there!", "Never come back!", "Error 404!"],
    0,
    'Ventana para aprender: "Best wishes" (mis mejores deseos) o "See you there!" (\xA1nos vemos all\xE1!) cierran mensajes con amabilidad.',
    "See you at the science fair!",
    'Practiquen despedirse diciendo "See you soon, friend!".'
  ]
];
const G7_MAT = [
  [
    "diques_flotantes",
    "Estad\xEDstica: media, moda y mediana",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Radiaci\xF3n en el Parque Solar",
    "Un parque fotovoltaico de Mendoza registr\xF3 la energ\xEDa generada durante 5 d\xEDas: 10, 12, 12, 14, 17 MWh.",
    "En la serie 10, 12, 12, 14, 17, \xBFcu\xE1l es la MEDIA (promedio) y cu\xE1l es la MODA?",
    ["Media: 13 MWh \xB7 Moda: 12 MWh", "Media: 12 MWh \xB7 Moda: 17 MWh", "Media: 15 MWh \xB7 Moda: 14 MWh"],
    0,
    "Ventana para aprender: Sumamos 10+12+12+14+17 = 65; dividido 5 d\xEDas = 13 (Media). El valor m\xE1s repetido es 12 (Moda).",
    "\xA1An\xE1lisis estad\xEDstico preciso!",
    "Identifiquen tambi\xE9n la MEDIANA (el valor central al estar ordenados: 12).",
    { kind: "stats", items: ["10", "12", "12", "14", "17"], caption: "Media = suma \xF7 5 \xB7 Moda = dato que m\xE1s se repite" }
  ],
  [
    "oasis_esmeralda",
    "Mediana en datos ordenados",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Precipitaciones Anuales",
    "Registramos mil\xEDmetros de lluvia de 5 meses secos: 18, 8, 25, 12, 10 mm.",
    "Si orden\xE1s los datos de menor a mayor (8, 10, 12, 18, 25), \xBFcu\xE1l es la MEDIANA?",
    ["10 mm", "12 mm", "18 mm"],
    1,
    "Ventana para aprender: La mediana es el dato ubicado exactamente en el centro despu\xE9s de ordenar la lista de menor a mayor.",
    "\xA1Mediana calculada con orden!",
    "Calculen tambi\xE9n el promedio (media) de esos cinco meses."
  ],
  [
    "cordillera_cristal",
    "Razones, proporciones y escala en mapas",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Escala Cartogr\xE1fica de la Provincia",
    "En un mapa de Mendoza con escala 1 cm : 25 km, medimos 6 cm entre dos localidades.",
    "\xBFCu\xE1l es la distancia real aproximada en kil\xF3metros entre ambas localidades?",
    ["150 km", "125 km", "31 km"],
    0,
    "Ventana para aprender: Si 1 cm representa 25 km, entonces 6 cm representan 6 \xD7 25 = 150 km reales.",
    "\xA1Uso profesional de escalas cartogr\xE1ficas!",
    "\xBFCu\xE1ntos cent\xEDmetros en ese mapa representar\xEDan 100 km?"
  ],
  [
    "desierto_secano",
    "Regla de tres simple directa e inversa",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Reforestaci\xF3n en Equipo",
    "4 voluntarios tardan 6 horas en plantar una hilera de algarrobos. Si se suman m\xE1s compa\xF1eros al mismo ritmo, tardar\xE1n MENOS tiempo.",
    "Con 8 voluntarios trabajando al mismo ritmo (el doble de personas), \xBFcu\xE1ntas horas tardar\xE1n?",
    ["12 horas", "3 horas", "4 horas"],
    1,
    "Ventana para aprender: Es proporcionalidad INVERSA: al duplicar las personas trabajando, el tiempo se reduce a la mitad (6 \xF7 2 = 3 horas).",
    "\xA1Excelente distinci\xF3n entre directa e inversa!",
    "Expliquen por qu\xE9 en este problema no ten\xEDa sentido multiplicar 6 \xD7 2."
  ],
  [
    "oasis_esmeralda",
    "Per\xEDmetro y \xE1rea del c\xEDrculo (Pi \u2248 3,14)",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Tanque Australiano Circular",
    "Calculamos la lona protectora para cubrir la boca circular de un tanque de 2 m de radio.",
    "Usando \xC1rea = \u03C0 \xD7 r\xB2 (con \u03C0 \u2248 3,14), \xBFqu\xE9 superficie aproximada tiene la tapa?",
    ["6,28 m\xB2", "12,56 m\xB2", "9,42 m\xB2"],
    1,
    "Ventana para aprender: Primero calculamos r\xB2 = 2\xB2 = 4. Luego multiplicamos 3,14 \xD7 4 = 12,56 m\xB2.",
    "\xA1Geometr\xEDa circular lograda!",
    "Verifiquen cu\xE1nto dar\xEDa el per\xEDmetro de la circunferencia (2 \xD7 \u03C0 \xD7 r)."
  ],
  [
    "diques_flotantes",
    "Ecuaciones simples de primer grado",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "La Inc\xF3gnita del Generador",
    "Tres turbinas iguales m\xE1s 15 kW auxiliares producen un total de 75 kW limpios: 3x + 15 = 75.",
    "\xBFCu\xE1ntos kW aporta cada turbina (valor de x)?",
    ["15 kW", "20 kW", "30 kW"],
    1,
    "Ventana para aprender: Restamos 15 de ambos lados: 3x = 60. Luego dividimos por 3: x = 20 kW.",
    "\xA1Ecuaci\xF3n resuelta con precisi\xF3n!",
    "Verifiquen reemplazando x por 20: 3(20) + 15 = 75."
  ],
  [
    "desierto_secano",
    "Probabilidad simple en sucesos",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "Ruleta de Ejes Transversales",
    'En una ruleta equilibrada de 8 sectores iguales hay 2 sectores de "Cultura del Agua" y 6 de otros ejes.',
    '\xBFCu\xE1l es la probabilidad de que al girar caiga en "Cultura del Agua"?',
    ["2/8 (o 1/4 = 25%)", "6/8 (75%)", "1/8 (12,5%)"],
    0,
    "Ventana para aprender: Probabilidad = casos favorables / casos totales = 2/8, que simplificado es 1/4 (0,25 = 25%).",
    "\xA1Noci\xF3n de probabilidad clara!",
    "\xBFQu\xE9 probabilidad queda para cualquiera de los otros 6 sectores? (75%)."
  ],
  [
    "cordillera_cristal",
    "Teorema de Pit\xE1goras aplicado (tri\xE1ngulo 3-4-5)",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Tirante del M\xE1stil E\xF3lico",
    "Sujetamos una torre vertical de 4 m de altura con un cable anclado en el suelo a 3 m de la base.",
    "\xBFCu\xE1nto mide el cable inclinado (hipotenusa) si 3\xB2 + 4\xB2 = c\xB2?",
    ["5 metros", "7 metros", "6 metros"],
    0,
    "Ventana para aprender: 3\xB2 + 4\xB2 = 9 + 16 = 25. La ra\xEDz cuadrada de 25 es 5 metros exactos.",
    "\xA1Tri\xE1ngulo rect\xE1ngulo cl\xE1sico dominado!",
    "\xBFSab\xEDan que los alba\xF1iles usan la terna 3-4-5 para verificar \xE1ngulos rectos de 90\xB0?"
  ],
  [
    "oasis_esmeralda",
    "Porcentaje de variaci\xF3n (aumento y reducci\xF3n)",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Eficiencia de L\xE1mparas LED",
    "Cambiamos focos antiguos de 100 W por luminarias LED de 15 W en la escuela.",
    "\xBFQu\xE9 porcentaje de potencia el\xE9ctrica se redujo en cada luminaria?",
    ["85% de ahorro", "15% de ahorro", "50% de ahorro"],
    0,
    "Ventana para aprender: De 100 W baj\xF3 a 15 W, es decir que disminuy\xF3 85 W sobre 100 = 85% menos consumo.",
    "\xA1Eficiencia energ\xE9tica calculada!",
    "Recuerden apagar las luces LED tambi\xE9n cuando hay buena luz solar natural."
  ],
  [
    "diques_flotantes",
    "Operaciones combinadas con par\xE9ntesis",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Jerarqu\xEDa de Operaciones",
    "Debemos resolver sin errores: 20 + 5 \xD7 (8 - 2).",
    "Respetando primero par\xE9ntesis y luego multiplicaci\xF3n antes de la suma, \xBFcu\xE1l es el resultado correcto?",
    ["150", "50", "30"],
    1,
    "Ventana para aprender: Primero el par\xE9ntesis: (8 - 2) = 6. Luego multiplicamos: 5 \xD7 6 = 30. Finalmente sumamos: 20 + 30 = 50.",
    "\xA1Jerarqu\xEDa de operaciones impecable!",
    "Comparen qu\xE9 error ocurre si alguien suma 20 + 5 antes de multiplicar."
  ]
];
const G7_LEN = [
  [
    "desierto_secano",
    "Lectura cr\xEDtica de noticias y verificaci\xF3n",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Detectar Noticias Falsas (Fake News)",
    "Recibimos un audio reenviado con tono alarmista sobre una emergencia sin fecha ni organismo emisor.",
    "\xBFQu\xE9 indicios ayudan a identificar posible desinformaci\xF3n o noticia falsa?",
    [
      "Titulares sensacionalistas, ausencia de fuente oficial verificable, errores y pedido urgente de reenviar",
      "Publicaci\xF3n en el sitio oficial del organismo p\xFAblico con fecha y autores",
      "Inclusi\xF3n de enlaces verificables a documentos t\xE9cnicos"
    ],
    0,
    "Ventana para aprender: El sensacionalismo y el anonimato buscan provocar reacci\xF3n r\xE1pida sin pensar; contrastar fuentes frena rumores.",
    "\xA1Lectura medi\xE1tica cr\xEDtica!",
    "Mencionen un paso r\xE1pido para chequear una noticia viral."
  ],
  [
    "oasis_esmeralda",
    "Ensayo escolar breve y postura fundamentada",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Escribir Opiniones con Respaldo",
    "Escribimos un texto breve sobre la importancia de los oasis frente al cambio clim\xE1tico.",
    "\xBFC\xF3mo se organiza cl\xE1sicamente la estructura de un texto de opini\xF3n o ensayo escolar?",
    [
      "Introducci\xF3n (presenta tema y tesis) -> Desarrollo (argumentos y datos) -> Conclusi\xF3n (s\xEDntesis y cierre)",
      "Solo tres preguntas sueltas sin respuesta",
      "\xCDndice al principio y t\xEDtulo al \xFAltimo rengl\xF3n"
    ],
    0,
    "Ventana para aprender: Ordenar introducci\xF3n, argumentos desarrollados y conclusi\xF3n persuasiva da fuerza y claridad a nuestras ideas.",
    "\xA1Estructura ensay\xEDstica lograda!",
    "Propongan una frase de cierre inspiradora sobre cuidar Mendoza."
  ],
  [
    "diques_flotantes",
    "Oraci\xF3n compuesta: coordinadas y yuxtapuestas",
    "Aprender a Aprender",
    "Cultura del Agua",
    "Construir Oraciones Complejas",
    'Leemos: "El agua es escasa, pero la cuidamos entre todos".',
    '\xBFQu\xE9 clase de conector es "pero" uniendo dos proposiciones con ideas contrastantes?',
    ["Nexo coordinante adversativo (indica oposici\xF3n o contraste)", "Preposici\xF3n de lugar", "Interjecci\xF3n"],
    0,
    'Ventana para aprender: Nexos como "pero", "sin embargo" o "aunque" contrastan dos ideas v\xE1lidas dentro del texto.',
    "\xA1Dominio sint\xE1ctico de 7\xB0 grado!",
    'Escriban mentalmente una oraci\xF3n usando "sino" o "aunque".'
  ],
  [
    "cordillera_cristal",
    "Relato policial y ciencia ficci\xF3n",
    "Aprender a Aprender",
    "Ciudadan\xEDa Digital",
    "Pistas del Relato Policial",
    "Analizamos un cuento donde una detective deduce qui\xE9n alter\xF3 los sensores del dique.",
    '\xBFQu\xE9 rol cumplen las "pistas falsas" y la deducci\xF3n l\xF3gica en el cuento policial cl\xE1sico?',
    [
      "Desaf\xEDan al lector a observar detalles con el detective hasta revelar la soluci\xF3n racional del enigma",
      "Hacen aparecer dragones que borran el misterio",
      "Explican recetas de pasteler\xEDa"
    ],
    0,
    "Ventana para aprender: El policial se apoya en indicios, coartadas y razonamiento l\xF3gico para reconstruir qu\xE9 ocurri\xF3.",
    "\xA1An\xE1lisis literario agudo!",
    "\xBFQu\xE9 diferencia hay entre el g\xE9nero policial y la ciencia ficci\xF3n?"
  ],
  [
    "oasis_esmeralda",
    "Signos de puntuaci\xF3n avanzados: dos puntos y comillas",
    "Comunicaci\xF3n",
    "Ciudadan\xEDa Digital",
    "Citar Fuentes con Exactitud",
    "Queremos incluir la frase textual de una investigadora mendocina en nuestro informe.",
    "\xBFQu\xE9 signos permiten citar textualmente las palabras exactas de otra persona?",
    ['Dos puntos (:) y comillas ("...") mencionando la fuente', "Par\xE9ntesis vac\xEDos", "Asteriscos aleatorios"],
    0,
    "Ventana para aprender: Las comillas delimitan las palabras exactas de otra persona y honran su autor\xEDa intelectual.",
    "\xA1Citaci\xF3n textual impecable!",
    "\xBFPara qu\xE9 otros casos usamos comillas en un texto? (T\xEDtulos de cuentos, iron\xEDa o palabras extranjeras)."
  ],
  [
    "diques_flotantes",
    "Variedades ling\xFC\xEDsticas y registros",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Adecuar el Registro al Contexto",
    "Notamos que no hablamos igual en una charla de recreo que al exponer un proyecto ante directivos.",
    "\xBFQu\xE9 demuestra saber elegir entre un registro informal y un registro formal?",
    [
      "Competencia comunicativa: adaptar el vocabulario a la situaci\xF3n, destinatario y prop\xF3sito sin discriminar modos regionales",
      "Que una \xFAnica forma sirve para todo momento sin pensar",
      "Que el lenguaje nunca cambia con la edad"
    ],
    0,
    "Ventana para aprender: Ninguna tonada regional vale menos; saber adecuar el registro formal o coloquial abre puertas en cada \xE1mbito.",
    "\xA1Conciencia socioling\xFC\xEDstica madura!",
    "Transformen un saludo coloquial en un saludo formal para una nota escolar."
  ],
  [
    "desierto_secano",
    "Oralidad y exposici\xF3n con apoyo visual",
    "Trabajo con otros",
    "Energ\xEDas Renovables",
    "Exponer sin Leer Toda la Diapositiva",
    "Presentamos en equipo nuestra investigaci\xF3n sobre energ\xEDa solar en Mendoza.",
    "\xBFCu\xE1l es la mejor t\xE9cnica para una exposici\xF3n oral clara frente al curso?",
    [
      "Usar tarjetas o diapositivas con palabras clave/gr\xE1ficos y explicar mirando al p\xFAblico con voz clara",
      "Llenar la pantalla de p\xE1rrafos diminutos y leerlos dando la espalda",
      "Hablar rapid\xEDsimo mirando el piso"
    ],
    0,
    "Ventana para aprender: El apoyo visual sintetiza cifras o esquemas; la voz, la postura y el contacto visual transmiten seguridad.",
    "\xA1Oratoria escolar de egresados!",
    "Practiquen decir en 10 segundos una frase clara mirando a su compa\xF1ero."
  ],
  [
    "cordillera_cristal",
    "Verboides: infinitivo, participio y gerundio",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Formas No Personales del Verbo",
    'En "Cuidando los glaciares, logramos proteger el agua", aparecen distintos verboides.',
    "Identifica en orden cu\xE1l es GERUNDIO (-ando/-iendo) y cu\xE1l es INFINITIVO (-ar/-er/-ir):",
    ["Cuidando (gerundio) y proteger (infinitivo)", "Proteger (gerundio) y cuidando (infinitivo)", "Logramos (infinitivo)"],
    0,
    "Ventana para aprender: Infinitivo termina en -ar/-er/-ir; Gerundio en -ando/-iendo; Participio en -ado/-ido.",
    "\xA1Morfolog\xEDa verbal precisa!",
    'Den un ejemplo de participio regular (-ado / -ido), como "cuidado" o "aprendido".'
  ],
  [
    "oasis_esmeralda",
    "Rese\xF1a cr\xEDtica de libro o pel\xEDcula",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Recomendar con Fundamento",
    "Escribimos una rese\xF1a para la biblioteca escolar sin contar el final (sin spoilers).",
    "\xBFQu\xE9 contiene una buena rese\xF1a literaria o audiovisual?",
    [
      "Ficha t\xE9cnica, breve s\xEDntesis sin revelar el final y una valoraci\xF3n argumentada sobre qu\xE9 aporta la obra",
      "Todo el final detallado en el primer rengl\xF3n",
      'Solo decir "me gust\xF3 mucho" sin explicar por qu\xE9'
    ],
    0,
    "Ventana para aprender: Argumentar qu\xE9 te atrap\xF3 (personajes, ritmo, tema) invita a otros lectores respetando la sorpresa.",
    "\xA1Cr\xEDtica cultural constructiva!",
    "Resuman en 1 oraci\xF3n por qu\xE9 recomendar\xEDan su libro favorito."
  ],
  [
    "diques_flotantes",
    "Hiperv\xEDnculos y lectura multimodal",
    "Aprender a Aprender",
    "Ciudadan\xEDa Digital",
    "Leer en Soportes Digitales",
    "Navegamos un art\xEDculo interactivo con texto, mapas, audio y enlaces.",
    "Al leer documentos web con muchos hiperv\xEDnculos, \xBFc\xF3mo evitamos perder el hilo del tema principal?",
    [
      "Manteniendo claro nuestro objetivo de b\xFAsqueda y evaluando qu\xE9 enlaces ampl\xEDan informaci\xF3n \xFAtil",
      "Haciendo clic en todas las publicidades emergentes",
      "Abriendo 50 pesta\xF1as sin leer ninguna"
    ],
    0,
    "Ventana para aprender: La lectura digital estrat\xE9gica selecciona enlaces relevantes y sintetiza notas propias.",
    "\xA1Lectura multimodal estrat\xE9gica!",
    "Cuenten c\xF3mo organizan apuntes cuando investigan en computadora."
  ]
];
const G7_SOC = [
  [
    "desierto_secano",
    "Ordenamiento territorial y ciudadan\xEDa digital",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Territorio Sostenible y Huella Digital",
    "En 7\xB0 grado integramos la planificaci\xF3n responsable del territorio mendocino con el cuidado en redes.",
    "Si encontr\xE1s una noticia viral alarmante sobre un corte masivo de agua sin fuente clara, \xBFqu\xE9 hace un ciudadano digital cr\xEDtico?",
    [
      "Verificar la fuente oficial (Irrigaci\xF3n / AYSAM / Defensa Civil) antes de compartir",
      "Reenviarla r\xE1pido sin leer para asustar a todos",
      "Publicar datos personales de vecinos en los comentarios"
    ],
    0,
    "Ventana para aprender: Verificar fuentes confiables, respetar la privacidad y frenar desinformaci\xF3n construye comunidad segura.",
    "\xA1Ciudadan\xEDa digital cr\xEDtica y responsable!",
    "Mencionen dos datos personales que jam\xE1s deben quedar p\xFAblicos en internet."
  ],
  [
    "oasis_esmeralda",
    "Ordenamiento territorial de Mendoza",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "\xBFD\xF3nde y C\xF3mo Crecen las Ciudades?",
    "El crecimiento urbano sin planificaci\xF3n suele avanzar sobre tierras agr\xEDcolas f\xE9rtiles o cauces aluvionales peligrosos.",
    "\xBFPara qu\xE9 sirve la Ley de Ordenamiento Territorial y Uso del Suelo en Mendoza?",
    [
      "Para planificar d\xF3nde es seguro construir viviendas, proteger tierras agr\xEDcolas de oasis y cuidar zonas fr\xE1giles",
      "Para construir barrios dentro de los lechos de r\xEDos secos aluvionales",
      "Para prohibir todos los parques p\xFAblicos"
    ],
    0,
    "Ventana para aprender: Ordenar el territorio evita inundaciones aluvionales, preserva suelos f\xE9rtiles del oasis y mejora servicios.",
    "\xA1Visi\xF3n territorial sustentable!",
    "\xBFPor qu\xE9 es peligroso construir sobre cauces secos o piedemonte sin obras aluvionales? (Por las crecidas intensas de tormentas de verano)."
  ],
  [
    "diques_flotantes",
    "Democracia, dictaduras y Memoria Hist\xF3rica",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Nunca M\xE1s: Valor de la Democracia",
    "Estudiamos la historia argentina del siglo XX y la recuperaci\xF3n democr\xE1tica de 1983.",
    "\xBFQu\xE9 derechos esenciales se pierden durante una dictadura y se recuperan con la democracia constitucional?",
    [
      "El voto libre, la divisi\xF3n de poderes, la libertad de expresi\xF3n y las garant\xEDas de justicia para todas las personas",
      "Solo el horario de los colectivos",
      "Ninguno, funcionan exactamente igual"
    ],
    0,
    "Ventana para aprender: La democracia garantiza derechos humanos, participaci\xF3n plural y resoluci\xF3n pac\xEDfica bajo la Constituci\xF3n.",
    "\xA1Memoria y compromiso democr\xE1tico!",
    "\xBFCada cu\xE1ntos a\xF1os votamos presidente y autoridades ejecutivas en Argentina? (Cada 4 a\xF1os)."
  ],
  [
    "cordillera_cristal",
    "Globalizaci\xF3n y desigualdades territoriales",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Conectados en un Mundo Desigual",
    "Hoy noticias y productos viajan en segundos por el mundo, pero no todas las regiones tienen el mismo acceso.",
    '\xBFQu\xE9 significa reducir la "brecha digital y social" en nuestras comunidades?',
    [
      "Garantizar conectividad, dispositivos educativos (como Chromebooks) y formaci\xF3n cr\xEDtica para todas las escuelas por igual",
      "Dejar sin acceso a las escuelas rurales",
      "Usar tecnolog\xEDa solo para entretenimiento pasivo"
    ],
    0,
    "Ventana para aprender: El acceso equitativo al conocimiento y a herramientas tecnol\xF3gicas es un derecho educativo fundamental.",
    "\xA1Mirada cr\xEDtica sobre la globalizaci\xF3n!",
    "\xBFC\xF3mo ayuda una computadora escolar en zonas alejadas de la ciudad?"
  ],
  [
    "oasis_esmeralda",
    "Huella h\xEDdrica y comercio responsable",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "El Agua Invisible en Cada Objeto",
    "Producir una remera de algod\xF3n o un cuaderno requiere litros de agua durante todo su ciclo industrial.",
    '\xBFQu\xE9 mide el concepto de "Huella H\xEDdrica"?',
    [
      "El volumen total de agua dulce utilizada directa e indirectamente para producir bienes y servicios que consumimos",
      "La cantidad de pasos que damos en la playa",
      "El tama\xF1o del tanque de agua de la escuela"
    ],
    0,
    "Ventana para aprender: Al alargar la vida \xFAtil de ropa, \xFAtiles y dispositivos y evitar desperdicio de comida, reducimos nuestra huella h\xEDdrica.",
    "\xA1Consumo consciente avanzado!",
    "Mencionen un objeto que puedan reparar o heredar en lugar de descartar."
  ],
  [
    "desierto_secano",
    "Econom\xEDa circular vs. econom\xEDa lineal",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    'Del "Usar y Tirar" al Ciclo Continuo',
    "Comparamos fabricar-usar-descartar (lineal) con dise\xF1ar para reparar, reutilizar y reciclar (circular).",
    "\xBFQu\xE9 propone el modelo de ECONOM\xCDA CIRCULAR en las ciudades modernas?",
    [
      "Dise\xF1ar productos duraderos y reincorporar materiales al ciclo productivo reduciendo residuos al m\xEDnimo",
      "Fabricar objetos imposibles de reparar para tirarlos al mes",
      "Quemar todos los residuos a cielo abierto"
    ],
    0,
    "Ventana para aprender: Como en la naturaleza, en la econom\xEDa circular el residuo de un proceso se transforma en recurso para otro.",
    "\xA1Pensamiento sist\xE9mico ambiental!",
    "\xBFQu\xE9 emprendimientos locales conocen que reciclan vidrio, cart\xF3n o neum\xE1ticos en Mendoza?"
  ],
  [
    "diques_flotantes",
    "Derechos digitales, privacidad y contrase\xF1as",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Cuidar Tu Identidad Digital",
    "Al egresar de primaria muchos chicos usan plataformas educativas, correo y redes.",
    "\xBFQu\xE9 h\xE1bito protege mejor tus cuentas digitales y privacidad personal?",
    [
      "Usar contrase\xF1as fuertes distintas, no compartir datos \xEDntimos ni ubicaci\xF3n en vivo y configurar perfiles privados",
      'Usar "123456" en todas las cuentas y publicar la direcci\xF3n de tu casa',
      "Aceptar solicitudes de personas desconocidas"
    ],
    0,
    "Ventana para aprender: Cuidar nuestra huella digital hoy protege nuestra seguridad y reputaci\xF3n presente y futura.",
    "\xA1Seguridad digital de 7\xB0 grado!",
    "Recuerden cerrar sesi\xF3n al usar una computadora compartida de la escuela."
  ],
  [
    "cordillera_cristal",
    "Bienes comunes de la Tierra: glaciares",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Ley de Protecci\xF3n de Glaciares",
    "En lo alto de los Andes mendocinos, glaciares descubiertos y de escombros regulan el agua todo el a\xF1o.",
    "\xBFPor qu\xE9 Argentina protege por ley nacional los glaciares y el ambiente periglacial?",
    [
      "Porque constituyen reservas estrat\xE9gicas de agua dulce esenciales para r\xEDos, ecosistemas y poblaciones en a\xF1os secos",
      "Porque solo sirven para pistas de patinaje",
      "Porque producen petr\xF3leo"
    ],
    0,
    "Ventana para aprender: Sin glaciares ni ambiente periglacial, los r\xEDos cuyanos sufrir\xEDan sequ\xEDas extremas al terminar la nieve invernal.",
    "\xA1Conciencia sobre bienes comunes estrat\xE9gicos!",
    "\xBFConocen alg\xFAn glaciar mendocino o parque provincial de alta monta\xF1a?"
  ],
  [
    "oasis_esmeralda",
    "Educaci\xF3n vial: transici\xF3n a peat\xF3n y ciclista aut\xF3nomo",
    "Compromiso y Responsabilidad",
    "Educaci\xF3n Vial",
    "Autonom\xEDa Segura Rumbo a Secundaria",
    "El pr\xF3ximo a\xF1o muchos recorrer\xE1n trayectos nuevos hacia la escuela secundaria.",
    "Como ciclista urbano en Mendoza, \xBFqu\xE9 regla de circulaci\xF3n es correcta?",
    [
      "Circular por la ciclov\xEDa o borde derecho en el sentido del tr\xE1nsito, se\xF1alizar giros con el brazo y usar casco y luces",
      "Ir en contramano por la vereda a toda velocidad",
      "Cruzar con auricular alto sin mirar esquinas"
    ],
    0,
    "Ventana para aprender: Hacerse predecible y visible respetando el sentido de circulaci\xF3n protege al ciclista y al peat\xF3n.",
    "\xA1Preparado para moverte con autonom\xEDa segura!",
    "Se\xF1alen con el brazo c\xF3mo indican un giro a la izquierda en bici."
  ],
  [
    "diques_flotantes",
    "Proyecto de vida y transici\xF3n a la secundaria",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Egresados con Prop\xF3sito",
    "Estamos cerrando la Educaci\xF3n Primaria en Mendoza con aprendizajes compartidos.",
    "\xBFQu\xE9 capacidades construidas en primaria te acompa\xF1ar\xE1n siempre en la escuela secundaria y la vida?",
    [
      "Aprender a aprender, pensamiento cr\xEDtico, comunicaci\xF3n, trabajo con otros, resoluci\xF3n de problemas y responsabilidad",
      "Memorizar sin comprender y olvidar al d\xEDa siguiente",
      "Dejar de preguntar cuando algo genera duda"
    ],
    0,
    "Ventana para aprender: Las 6 Capacidades Fundamentales del DCP te preparan para seguir creciendo, preguntando y cooperando en secundaria.",
    "\xA1Orgullo de egresado/a mendocino/a!",
    "Compartan una fortaleza que descubrieron en su compa\xF1ero durante el juego."
  ]
];
const G7_NAT = [
  [
    "cordillera_cristal",
    "Transformaciones y energ\xEDas renovables en Mendoza",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "Energ\xEDa Fotovoltaica y E\xF3lica",
    "Mendoza aprovecha su alt\xEDsima radiaci\xF3n solar anual, los vientos andinos y los saltos de agua en diques.",
    "\xBFQu\xE9 transformaci\xF3n de energ\xEDa ocurre dentro de un panel solar fotovoltaico conectado a una escuela?",
    [
      "Energ\xEDa lum\xEDnica (radiaci\xF3n solar) -> Energ\xEDa el\xE9ctrica",
      "Energ\xEDa nuclear -> Energ\xEDa sonora",
      "Energ\xEDa mec\xE1nica -> Energ\xEDa f\xF3sil"
    ],
    0,
    "Ventana para aprender: La energ\xEDa se conserva y transforma; las celdas de silicio convierten fotones de luz solar directamente en corriente el\xE9ctrica.",
    "\xA1Dominio de transformaciones energ\xE9ticas!",
    "\xBFQu\xE9 transformaci\xF3n ocurre en una turbina hidroel\xE9ctrica de Potrerillos? (Potencial/cin\xE9tica del agua -> mec\xE1nica -> el\xE9ctrica)."
  ],
  [
    "oasis_esmeralda",
    "Ecosistemas: flujo de energ\xEDa y ciclos de materia",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "\xBFPor qu\xE9 la Energ\xEDa Fluye y la Materia Recicla?",
    "Comparamos el recorrido de los nutrientes del suelo con el recorrido de la energ\xEDa solar en el oasis.",
    "\xBFCu\xE1l afirmaci\xF3n describe correctamente la diferencia entre materia y energ\xEDa en un ecosistema?",
    [
      "La materia circula en ciclos cerrados (agua, carbono, minerales) y la energ\xEDa fluye unidireccionalmente desde el sol disip\xE1ndose como calor",
      "La energ\xEDa da vueltas eternas sin necesitar al Sol",
      "La materia desaparece por completo despu\xE9s de cada comida"
    ],
    0,
    "Ventana para aprender: Los descomponedores cierran el ciclo de la materia, mientras el ecosistema depende de aporte continuo de luz solar.",
    "\xA1Ecolog\xEDa de sistemas comprendida!",
    "Nombren al menos 2 factores abi\xF3ticos clave de un ecosistema (agua, luz, temperatura, suelo)."
  ],
  [
    "diques_flotantes",
    "Energ\xEDa cin\xE9tica y potencial gravitatoria",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "El Agua Represada en el Dique",
    "El agua almacenada a gran altura detr\xE1s de la pared del dique espera para caer por los conductos.",
    "\xBFQu\xE9 tipo de energ\xEDa posee el agua acumulada en altura antes de abrir la compuerta?",
    ["Energ\xEDa potencial gravitatoria", "Energ\xEDa qu\xEDmica de combusti\xF3n", "Energ\xEDa sonora"],
    0,
    "Ventana para aprender: Al caer por gravedad se transforma en energ\xEDa cin\xE9tica (movimiento) capaz de hacer girar las turbinas.",
    "\xA1Mec\xE1nica energ\xE9tica clara!",
    "Den un ejemplo cotidiano de energ\xEDa potencial (ej. pelota sostenida arriba antes de soltarla)."
  ],
  [
    "desierto_secano",
    "Calentamiento global y gases de efecto invernadero",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "Equilibrio T\xE9rmico del Planeta",
    "El efecto invernadero natural mantiene habitable la Tierra, pero el exceso de gases emitidos por combustibles f\xF3siles lo intensifica.",
    "\xBFQu\xE9 gas liberado masivamente al quemar carb\xF3n, gas y petr\xF3leo es el principal impulsor del calentamiento global actual?",
    ["Di\xF3xido de carbono (CO2)", "Nitr\xF3geno puro estable", "Vapor de hierro"],
    0,
    "Ventana para aprender: Reducir consumo innecesario, cuidar bosques (sumideros de CO2) y pasar a energ\xEDas renovables mitiga el calentamiento global.",
    "\xA1Ciencia clim\xE1tica rigurosa!",
    "\xBFC\xF3mo ayudan los \xE1rboles de Mendoza a equilibrar el CO2 del aire? (Lo absorben en la fotos\xEDntesis)."
  ],
  [
    "oasis_esmeralda",
    "Sistema nervioso y respuesta a est\xEDmulos",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "Del Est\xEDmulo a la Respuesta",
    "Tocamos sin querer una tetera caliente y retiramos la mano en una fracci\xF3n de segundo.",
    "\xBFQu\xE9 \xF3rgano del sistema nervioso coordina el procesamiento consciente, la memoria y los sentidos?",
    ["El enc\xE9falo (cerebro) junto a la m\xE9dula espinal y nervios", "El est\xF3mago", "El p\xE1ncreas"],
    0,
    "Ventana para aprender: Los receptores captan est\xEDmulos, las neuronas transmiten impulsos el\xE9ctricos y el sistema nervioso central elabora respuestas.",
    "\xA1Neurobiolog\xEDa b\xE1sica clara!",
    "\xBFQu\xE9 h\xE1bito protege la salud del sistema nervioso? (Dormir bien, proteger la cabeza con casco, evitar sustancias t\xF3xicas)."
  ],
  [
    "cordillera_cristal",
    "Placas tect\xF3nicas y formaci\xF3n de los Andes",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "\xBFPor qu\xE9 Creci\xF3 la Cordillera?",
    "Observamos pliegues gigantescos de roca inclinada cerca del Aconcagua.",
    "\xBFQu\xE9 proceso geol\xF3gico de millones de a\xF1os elev\xF3 la Cordillera de los Andes y explica la sismicidad en Cuyo?",
    [
      "El choque y subducci\xF3n de la placa oce\xE1nica de Nazca por debajo de la placa Sudamericana",
      "El impacto diario de olas del mar",
      "La erosi\xF3n del viento suave en un verano"
    ],
    0,
    "Ventana para aprender: La tect\xF3nica de placas empuja y pliega la corteza terrestre, creando monta\xF1as, volcanes y sismos.",
    "\xA1Geolog\xEDa andina comprendida!",
    "Recuerden que la misma fuerza explica por qu\xE9 existen f\xF3siles marinos antiguos en lo alto de la cordillera."
  ],
  [
    "diques_flotantes",
    "\xC1tomos, mol\xE9culas y tabla peri\xF3dica b\xE1sica",
    "Aprender a Aprender",
    "Cultura del Agua",
    "La F\xF3rmula del Agua Pura",
    "Analizamos la mol\xE9cula elemental que sostiene toda la vida en el Oasis.",
    "\xBFQu\xE9 representa exactamente la f\xF3rmula qu\xEDmica H\u2082O?",
    [
      "Que cada mol\xE9cula de agua est\xE1 formada por 2 \xE1tomos de Hidr\xF3geno unidos a 1 \xE1tomo de Ox\xEDgeno",
      "Que tiene 2 litros de hidr\xF3geno y 1 kilo de sal",
      "Que es un elemento met\xE1lico"
    ],
    0,
    "Ventana para aprender: Los sub\xEDndices indican la cantidad de \xE1tomos de cada elemento en una mol\xE9cula (H=2, O=1).",
    "\xA1Introducci\xF3n qu\xEDmica excelente!",
    "\xBFCu\xE1l es la f\xF3rmula de la mol\xE9cula de ox\xEDgeno que respiramos (O\u2082) y del di\xF3xido de carbono (CO\u2082)?"
  ],
  [
    "desierto_secano",
    "Biodiversidad y especies ex\xF3ticas invasoras",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Cuidar lo Nativo Frente a Invasores",
    "Algunas especies tra\xEDdas de otros continentes sin depredadores naturales desplazan a la flora y fauna de Mendoza.",
    "\xBFQu\xE9 peligro provoca liberar mascotas ex\xF3ticas o plantas invasoras (como la rosa mosqueta o el tamarindo en cauces) en \xE1reas naturales?",
    [
      "Compiten por agua y alimento desplazando a las especies nativas y alterando el ecosistema local",
      "Aumentan autom\xE1ticamente las lluvias",
      "No interact\xFAan con nadie"
    ],
    0,
    "Ventana para aprender: Nunca debemos liberar animales dom\xE9sticos/ex\xF3ticos ni arrojar restos de plantas ex\xF3ticas en reservas naturales.",
    "\xA1Biolog\xEDa de la conservaci\xF3n aplicada!",
    "Nombren 2 especies nativas valiosas de Mendoza (jarilla, algarrobo, cha\xF1ar, guanaco, c\xF3ndor, pichiciego)."
  ],
  [
    "oasis_esmeralda",
    "Salud integral, prevenci\xF3n y adicciones",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Decisiones Saludables con Criterio",
    "Conversamos en clase sobre c\xF3mo cuidar el cuerpo en la pubertad frente a presiones sociales o publicidad enga\xF1osa.",
    "\xBFCu\xE1l de estas acciones fortalece una salud integral f\xEDsica, mental y social?",
    [
      "Alimentaci\xF3n variada, descanso, actividad f\xEDsica, v\xEDnculos afectivos sanos y rechazo a sustancias t\xF3xicas o vapeadores",
      "Probar sustancias nocivas para imitar a un grupo",
      "Ignorar se\xF1ales de malestar emocional sin hablar con adultos de confianza"
    ],
    0,
    "Ventana para aprender: La salud integral incluye autonom\xEDa cr\xEDtica, informaci\xF3n cient\xEDfica veraz y redes de apoyo familiar y escolar.",
    "\xA1Cuidado integral y madurez!",
    "\xBFA qui\xE9nes pueden acudir en la escuela o familia ante cualquier duda de salud?"
  ],
  [
    "cordillera_cristal",
    "Investigaci\xF3n cient\xEDfica: hip\xF3tesis y experimentaci\xF3n",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Dise\xF1ar un Experimento Controlado",
    "Queremos probar si el color de un recipiente influye en cu\xE1nto se calienta agua al sol.",
    "Para que la prueba sea cient\xEDficamente v\xE1lida, \xBFqu\xE9 variable debemos cambiar y cu\xE1les mantener iguales?",
    [
      "Cambiar solo el color del recipiente (variable independiente) y mantener igual cantidad de agua, material, tiempo y sol",
      "Poner un recipiente al sol con 1 litro y otro en la sombra con 10 litros",
      "No medir la temperatura ni al principio ni al final"
    ],
    0,
    "Ventana para aprender: En un experimento controlado se modifica una sola variable por vez para asegurar que la diferencia observada se deba a ella.",
    "\xA1M\xE9todo cient\xEDfico riguroso!",
    "Formulen su hip\xF3tesis: \xBFqu\xE9 recipiente se calentar\xE1 m\xE1s r\xE1pido, el blanco o el negro mate?"
  ]
];
const G7_ART = [
  [
    "oasis_esmeralda",
    "Artes Visuales: dise\xF1o gr\xE1fico y comunicaci\xF3n visual",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Identidad Visual de Nuestro Proyecto",
    'Dise\xF1amos el logotipo de la campa\xF1a escolar "Oasis Cero Desperdicio".',
    "\xBFQu\xE9 hace efectivo a un buen logotipo o isologotipo institucional?",
    [
      "S\xEDntesis clara de formas, legibilidad a cualquier tama\xF1o, pocos colores arm\xF3nicos y relaci\xF3n con el mensaje",
      "Poner 15 p\xE1rrafos largos y 20 fotos encimadas",
      "Letras ilegibles casi del mismo color que el fondo"
    ],
    0,
    'Ventana para aprender: "Menos es m\xE1s" en dise\xF1o gr\xE1fico: un buen s\xEDmbolo se reconoce en un segundo tanto en un cartel como en un \xEDcono chico.',
    "\xA1Criterio de dise\xF1o gr\xE1fico profesional!",
    "Mencionen un \xEDcono cotidiano que reconozcan al instante sin leer texto."
  ],
  [
    "diques_flotantes",
    "M\xFAsica: polirritmia y arreglos colectivos",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Dos Ritmos que Conversan",
    "Dividimos el curso: un grupo marca negras constantes y el otro agrega s\xEDncopas de chacarera o cueca.",
    "\xBFQu\xE9 ocurre musicalmente cuando suenan simult\xE1neamente distintos patrones r\xEDtmicos complementarios?",
    ["Polirritmia / riqueza r\xEDtmica en ensamble", "Ruido accidental sin pulso", "Monoton\xEDa absoluta"],
    0,
    "Ventana para aprender: En la m\xFAsica latinoamericana la polirritmia entrelaza bajos, parches y guitarras sobre un comp\xE1s com\xFAn.",
    "\xA1Ensamble polirr\xEDtmico logrado!",
    "Prueben llevar un pulso con el pie y otro ritmo simple con palmas."
  ],
  [
    "desierto_secano",
    "Multimedia y lenguaje audiovisual: planos",
    "Aprender a Aprender",
    "Ciudadan\xEDa Digital",
    "Contar Historias en Video Corto",
    "Grabamos un breve documental escolar sobre la flora nativa del secano.",
    "\xBFPara qu\xE9 sirve usar un PRIMER PLANO en cine o video?",
    [
      "Para destacar emociones en un rostro o detalles peque\xF1os importantes de un objeto/planta",
      "Para mostrar todo el mapa provincial desde un sat\xE9lite",
      "Para cortar el audio del video"
    ],
    0,
    "Ventana para aprender: El plano general ubica el contexto (la isla o cerro); el plano medio sigue la acci\xF3n; el primer plano conecta con la emoci\xF3n o detalle.",
    "\xA1Lenguaje audiovisual dominado!",
    "\xBFQu\xE9 plano usar\xEDan primero al empezar un documental de Mendoza?"
  ],
  [
    "cordillera_cristal",
    "Teatro: creaci\xF3n colectiva y dramaturgia",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Escribir Escenas de Egreso",
    "El grupo crea una obra breve reflejando recuerdos y sue\xF1os hacia la secundaria.",
    "En una creaci\xF3n teatral colectiva, \xBFqu\xE9 aporta cada integrante adem\xE1s de actuar?",
    [
      "Ideas de guion, sonido, iluminaci\xF3n, escenograf\xEDa, vestuario y organizaci\xF3n de ensayos",
      "Nada, solo observa el director",
      "Competir para boicotear la escena del otro"
    ],
    0,
    "Ventana para aprender: El teatro es el arte del encuentro donde m\xFAltiples oficios y talentos se suman en escena.",
    "\xA1Creaci\xF3n colectiva valiosa!",
    "\xBFQu\xE9 rol detr\xE1s o delante de escena les entusiasma m\xE1s probar?"
  ],
  [
    "oasis_esmeralda",
    "Danza y expresi\xF3n corporal contempor\xE1nea",
    "Comunicaci\xF3n",
    "Cultura del Agua",
    "El Movimiento del Agua en el Cuerpo",
    "Exploramos calidades de movimiento: fluidez continua como acequia vs. quiebre seco como cristal.",
    "Cuando alternamos movimientos suaves ligados con detenciones s\xFAbitas, trabajamos:",
    ["Calidades de movimiento y contraste din\xE1mico expresivo", "Ejercicios de memoria aritm\xE9tica", "Estiramiento est\xE1tico \xFAnico"],
    0,
    "Ventana para aprender: Jugar con tiempo, peso, espacio y flujo permite comunicar ideas y emociones sin palabras.",
    "\xA1Expresi\xF3n corporal consciente!",
    "Hagan un gesto fluido lento con una mano como una ola."
  ],
  [
    "diques_flotantes",
    "Artes Visuales: instalaci\xF3n art\xEDstica contempor\xE1nea",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Transformar el Espacio con Sentido",
    "Montamos en el patio una instalaci\xF3n hecha con botellas pl\xE1sticas limpias iluminadas que forman un r\xEDo colgante.",
    "\xBFEn qu\xE9 se diferencia una INSTALACI\xD3N art\xEDstica de un cuadro colgado tradicional?",
    [
      "Ocupa e interviene un espacio tridimensional completo invitando al espectador a recorrerlo y reflexionar",
      "Se guarda cerrada en un caj\xF3n",
      "Mide menos de 5 cent\xEDmetros"
    ],
    0,
    "Ventana para aprender: La instalaci\xF3n convierte el entorno en obra inmersiva, combinando objetos, luz y mensaje cr\xEDtico.",
    "\xA1Arte contempor\xE1neo escolar!",
    "\xBFQu\xE9 tema ambiental o social elegir\xEDan para una instalaci\xF3n en su escuela?"
  ],
  [
    "desierto_secano",
    "M\xFAsica: tecnolog\xEDa y producci\xF3n sonora \xE9tica",
    "Aprender a Aprender",
    "Ciudadan\xEDa Digital",
    "Mezcla y Uso Responsable del Sonido",
    "Editamos pistas de audio para nuestro proyecto escolar cuidando niveles y audici\xF3n.",
    "\xBFQu\xE9 buena pr\xE1ctica protege tanto nuestros o\xEDdos como la calidad de la mezcla sonora?",
    [
      "Evitar vol\xFAmenes excesivos en auriculares, equilibrar voz y m\xFAsica de fondo y no saturar el audio",
      "Subir el volumen al 100% con distorsi\xF3n",
      "Poner la m\xFAsica m\xE1s fuerte que quien habla"
    ],
    0,
    "Ventana para aprender: Cuidar la salud auditiva (regla 60/60 en auriculares) y equilibrar planos sonoros hace profesional cualquier proyecto.",
    "\xA1Producci\xF3n sonora cuidada!",
    "Recuerden bajar el volumen de auriculares en ambientes tranquilos."
  ],
  [
    "cordillera_cristal",
    "Patrimonio art\xEDstico de Mendoza",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Artistas y Espacios Culturales Locales",
    "Conocemos museos, esculturas y m\xFAsica popular nacida en nuestra provincia.",
    "\xBFQu\xE9 aporta visitar museos, teatros o talleres de artistas de Mendoza como el ECA o museos locales?",
    [
      "Ampl\xEDa nuestra mirada cr\xEDtica, conecta con creadores vivos de nuestra tierra y despierta vocaciones",
      "Sirve \xFAnicamente para copiar ex\xE1menes sin mirar las obras",
      "Solo interesa a turistas extranjeros"
    ],
    0,
    "Ventana para aprender: El arte mendocino dialoga con nuestro paisaje, historia y desaf\xEDos contempor\xE1neos.",
    "\xA1Identidad cultural fortalecida!",
    "\xBFVisitaron alguna vez el Cerro de la Gloria, el Teatro Independencia o un centro cultural cercano?"
  ],
  [
    "oasis_esmeralda",
    "Artes Visuales: perspectiva c\xF3nica (punto de fuga)",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "La Alameda que Se Pierde en el Horizonte",
    "Dibujamos una calle arbolada con acequias que se aleja hacia las monta\xF1as.",
    "En perspectiva c\xF3nica con un punto de fuga, \xBFhacia d\xF3nde convergen las l\xEDneas paralelas de la calle y las copas de los \xE1rboles?",
    [
      "Hacia un mismo punto de fuga ubicado sobre la l\xEDnea del horizonte",
      "Hacia las cuatro esquinas opuestas de la hoja",
      "No convergen nunca"
    ],
    0,
    "Ventana para aprender: Trazar la l\xEDnea del horizonte y unir l\xEDneas hacia el punto de fuga crea ilusi\xF3n real de profundidad espacial.",
    "\xA1Perspectiva arquitect\xF3nica lograda!",
    "Observen un pasillo largo de su escuela: \xA1sus l\xEDneas parecen juntarse al fondo!"
  ],
  [
    "diques_flotantes",
    "Lectura cr\xEDtica de estereotipos en medios",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Belleza Real y Filtros Digitales",
    "Analizamos im\xE1genes retocadas con filtros extremos en redes y publicidades.",
    "\xBFPor qu\xE9 es importante recordar que muchas im\xE1genes publicitarias est\xE1n editadas digitalmente?",
    [
      "Para no comparar nuestro cuerpo o vida real con modelos irreales ni dejar da\xF1ar nuestra autoestima",
      "Para comprar todos los filtros posibles",
      "Porque las fotos editadas muestran la biolog\xEDa real exacta"
    ],
    0,
    "Ventana para aprender: Valorar la diversidad real de cuerpos, estilos y culturas protege el bienestar emocional en la preadolescencia.",
    "\xA1Mirada cr\xEDtica y saludable ante los medios!",
    "Compartan algo \xFAnico que valoran de su propia personalidad o creatividad."
  ]
];
const G7_EFI = [
  [
    "oasis_esmeralda",
    "Planificaci\xF3n personal de actividad f\xEDsica",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Tu Rutina Activa Semanal",
    "En 7\xB0 grado aprendemos a organizar h\xE1bitos saludables propios fuera del horario escolar.",
    "Seg\xFAn recomendaciones de salud infantil y adolescente, \xBFcu\xE1nto tiempo aproximado de movimiento diario conviene acumular?",
    [
      "Al menos 60 minutos diarios de actividad f\xEDsica moderada o vigorosa (caminar, bici, deporte, juego)",
      "5 minutos al mes",
      "5 horas nocturnas sin dormir"
    ],
    0,
    "Ventana para aprender: Sumar traslados activos, recreos en movimiento y deporte fortalece huesos, coraz\xF3n y estado de \xE1nimo.",
    "\xA1Plan activo saludable!",
    "Calculen cu\xE1ntos minutos se mueven hoy entre caminata, recreo y juego."
  ],
  [
    "diques_flotantes",
    "Reglamento y estrategia en deportes de conjunto",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Leer el Juego con Compa\xF1eros",
    "En v\xF3ley o b\xE1squet escolar analizamos las rotaciones y apoyos entre l\xEDneas.",
    "\xBFPor qu\xE9 es clave cubrir las espaldas del compa\xF1ero que va a recibir o marcar la pelota?",
    [
      "Porque da seguridad defensiva y transforma errores individuales en jugadas recuperadas en equipo",
      "Porque anula al arquero",
      "Porque acorta la cancha a la mitad"
    ],
    0,
    "Ventana para aprender: El apoyo defensivo constante demuestra solidaridad t\xE1ctica y multiplica la confianza grupal.",
    "\xA1Estrategia colectiva de nivel superior!",
    'Acuerden una palabra corta de aviso en equipo (ej. "\xA1M\xEDa!" o "\xA1Voy!").'
  ],
  [
    "desierto_secano",
    "Ergonom\xEDa y cuidado postural frente a pantallas",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Sentarse Bien en la Chromebook",
    "Pasamos tiempo investigando, programando o estudiando en la computadora escolar.",
    "\xBFQu\xE9 postura ergon\xF3mica cuida cuello, vista y espalda al trabajar con una notebook o Chromebook?",
    [
      "Espalda apoyada, pies firmes, pantalla elevada cerca de la altura de los ojos y pausas activas cada 35 minutos",
      "Acostado boca abajo doblando el cuello en \xE1ngulo extremo 3 horas",
      "Pegando la nariz a 10 cm del monitor a oscuras"
    ],
    0,
    "Ventana para aprender: Ergonom\xEDa y pausas para estirar y mirar lejos previenen dolores de cabeza, cuello y fatiga visual.",
    "\xA1Ergonom\xEDa digital aplicada!",
    "Enderecen la espalda y bajen los hombros relajados ahora mismo."
  ],
  [
    "cordillera_cristal",
    "Orientaci\xF3n en terreno abierto (br\xFAjula y mapa)",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Gu\xEDas de Orientaci\xF3n Natural",
    "Participamos de un juego de orientaci\xF3n buscando postas naturales con mapa y br\xFAjula.",
    "En Mendoza, si mir\xE1s directamente hacia la Cordillera de los Andes (con el sol saliendo a tus espaldas), \xBFhacia qu\xE9 punto cardinal est\xE1s mirando?",
    ["Hacia el OESTE", "Hacia el ESTE", "Hacia el NORTE"],
    0,
    "Ventana para aprender: En Mendoza, la gran Cordillera marca el Oeste y el sol sale por el Este (llanura).",
    "\xA1Orientaci\xF3n mendocina infalible!",
    "Se\xF1alen d\xF3nde queda la cordillera respecto de donde est\xE1n sentados ahora."
  ],
  [
    "oasis_esmeralda",
    "Igualdad de oportunidades en el deporte",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Deportes Sin Prejuicios",
    "En el patio organizamos torneos mixtos donde todos eligen qu\xE9 deporte probar.",
    '\xBFQu\xE9 respuesta desmonta prejuicios diciendo que un deporte es "solo para varones" o "solo para mujeres"?',
    [
      "Todas las disciplinas (f\xFAtbol, v\xF3ley, danza, rugby, atletismo, gimnasia) desarrollan capacidades humanas abiertas a cualquier persona",
      "Prohibir elegir libremente el deporte",
      "Separar las reglas seg\xFAn prejuicios antiguos"
    ],
    0,
    "Ventana para aprender: El juego y el deporte pertenecen a todos por igual en condiciones de respeto y cuidado mutuo.",
    "\xA1Deporte inclusivo y equitativo!",
    "Celebren el derecho de cada estudiante a probar la actividad f\xEDsica que disfrute."
  ],
  [
    "diques_flotantes",
    "Prevenci\xF3n de lesiones y uso de protecciones",
    "Pensamiento Cr\xEDtico",
    "Educaci\xF3n Vial",
    "Protecciones en Skate, Rollers y Bici",
    "Muchos j\xF3venes practican deportes sobre ruedas en pistas o parques.",
    "\xBFQu\xE9 elementos de protecci\xF3n reducen dr\xE1sticamente fracturas y traumatismos en pat\xEDn, skate o ciclismo?",
    ["Casco homologado bien abrochado, mu\xF1equeras, coderas y rodilleras", "Solo bufanda larga suelta", "Ojotas sin correa"],
    0,
    "Ventana para aprender: El reflejo natural al caer es apoyar manos y golpear cabeza o rodillas; el equipo de protecci\xF3n absorbe ese impacto.",
    "\xA1Deporte sobre ruedas seguro!",
    "Verifiquen que el casco cubra la frente sin quedar ca\xEDdo hacia atr\xE1s."
  ],
  [
    "desierto_secano",
    "Primeros auxilios: maniobra ante atragantamiento o desmayo",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Actuar R\xE1pido y Avisar Emergencias",
    "En una salida escolar alguien se marea por calor intenso o golpea fuerte.",
    "Adem\xE1s de asistir con calma, sombra, ventilaci\xF3n y avisar al docente, \xBFqu\xE9 n\xFAmero gratuito unificado de emergencias funciona en Mendoza?",
    ["911 (Emergencias) / 107 (Salud)", "0000", "9999"],
    0,
    "Ventana para aprender: Conocer los tel\xE9fonos 911 y 107 (y 100 Bomberos / 103 Defensa Civil) permite pedir asistencia profesional velozmente.",
    "\xA1Saberes que salvan vidas!",
    "Repasen los tel\xE9fonos de emergencia locales con su grupo."
  ],
  [
    "cordillera_cristal",
    "Autoconocimiento motor y metas personales",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Superarse a Uno Mismo",
    "En 7\xB0 grado medimos nuestro propio progreso entre abril y noviembre sin compararnos agresivamente.",
    "\xBFPor qu\xE9 es m\xE1s motivador comparar tu marca o habilidad actual con tu propio punto de partida?",
    [
      "Porque valora tu esfuerzo constante, constancia y progreso real sin frustraci\xF3n injusta",
      "Porque hace que nadie entrene",
      "Porque niega la ayuda del docente"
    ],
    0,
    "Ventana para aprender: Cada cuerpo tiene tiempos distintos; mejorar paso a paso tu propia marca es el mejor triunfo.",
    "\xA1Mentalidad de crecimiento saludable!",
    "Recuerden una habilidad motriz que hoy les sale mucho mejor que en 4\xB0 o 5\xB0 grado."
  ],
  [
    "oasis_esmeralda",
    "Etiquetas de bebidas deportivas vs. agua",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "\xBFNecesito Bebidas Energizantes?",
    'Vemos publicidades llamativas de bebidas azucaradas o "energizantes" con cafe\xEDna para j\xF3venes.',
    "\xBFQu\xE9 riesgo tiene consumir bebidas energizantes con cafe\xEDna y exceso de az\xFAcar en edad escolar?",
    [
      "Pueden alterar el sue\xF1o, acelerar palpitaciones, provocar nerviosismo y no son saludables para ni\xF1os y adolescentes",
      "Son indispensables para caminar dos cuadras",
      "Reemplazan al agua y a las frutas"
    ],
    0,
    "Ventana para aprender: En Primaria, el agua segura y la alimentaci\xF3n real brindan toda la hidrataci\xF3n y energ\xEDa necesarias sin estimulantes da\xF1inos.",
    "\xA1Elecci\xF3n cr\xEDtica saludable!",
    "Comparen los ingredientes de una fruta real con una bebida artificial."
  ],
  [
    "diques_flotantes",
    "Organizaci\xF3n de eventos escolares comunitarios",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Nuestra Jornada Recreativa Final",
    "Los alumnos de 7\xB0 grado dise\xF1an estaciones de juegos cooperativos para los chicos de 1\xB0 Ciclo.",
    "\xBFQu\xE9 deben cuidar al planificar juegos para los m\xE1s chiquitos de 1\xB0 y 2\xB0 grado?",
    [
      "Reglas simples, espacios seguros sin choques, acompa\xF1amiento paciente y mucha alegr\xEDa compartida",
      "Competencias eliminatorias donde quedan afuera a los 10 segundos",
      "Reglas escritas en 5 p\xE1ginas dif\xEDciles"
    ],
    0,
    "Ventana para aprender: Cuidar y guiar a los grados menores cierra el ciclo primario ejerciendo liderazgo solidario.",
    "\xA1Liderazgo solidario de 7\xB0 grado!",
    "Imaginen un juego hermoso que organizar\xEDan para primer grado."
  ]
];
const G7_ING = [
  [
    "cordillera_cristal",
    "Sustainable energy vocabulary & reading",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "Clean Power for Mendoza",
    'Leemos un breve reporte en ingl\xE9s: "Solar and wind energy produce clean electricity without polluting the air."',
    "According to the text, what is the main advantage of solar and wind energy?",
    [
      "They generate electricity without air pollution",
      "They burn large amounts of coal",
      "They only work underground"
    ],
    0,
    'Ventana para aprender: "Without polluting" significa "sin contaminar".',
    "Clean energy reading mastered!",
    "Mencionen otra palabra en ingl\xE9s conectada a energ\xEDa limpia (ej. renewable, sun, wind)."
  ],
  [
    "oasis_esmeralda",
    "First Conditional (If + Present, will)",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "If We Save Water Today...",
    "Expresamos relaciones de causa y efecto futuro en ingl\xE9s.",
    'Completa la oraci\xF3n condicional correctamente: "If we protect the glaciers, our rivers ___ have clean water."',
    ["will", "did", "were"],
    0,
    "Ventana para aprender: First Conditional (situaci\xF3n real posible): If + Present Simple, ... WILL + verbo base.",
    "First conditional nailed!",
    'Inventen otro final para: "If we plant trees, ...".'
  ],
  [
    "diques_flotantes",
    "Digital citizenship in English",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Think Before You Post",
    "Creamos una campa\xF1a biling\xFCe escolar sobre convivencia segura en redes.",
    '\xBFQu\xE9 significa la sigla y regla "THINK before you share online: Is it True, Helpful, Inspiring, Necessary, Kind?"',
    [
      "Verificar si lo que compartimos es verdadero, \xFAtil, necesario y amable",
      "Publicar cualquier rumor r\xE1pido sin leer",
      "Compartir claves privadas"
    ],
    0,
    "Ventana para aprender: True (verdadero), Helpful (\xFAtil), Inspiring (inspirador), Necessary (necesario), Kind (amable).",
    "Thoughtful digital citizen!",
    "Elijan su palabra favorita del acr\xF3nimo THINK."
  ],
  [
    "desierto_secano",
    "Present Perfect (experience with ever / already)",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Have You Ever Visited Mendoza?",
    "Entrevistamos en ingl\xE9s a estudiantes sobre experiencias vividas.",
    '\xBFQu\xE9 respuesta es gramaticalmente correcta ante "Have you ever planted a tree?"',
    ["Yes, I have planted two trees at school!", "Yes, I has planting yesterday.", "No, I didn\u2019t has."],
    0,
    "Ventana para aprender: En Present Perfect usamos HAVE / HAS + participio pasado (have planted, has visited).",
    "Yes, you have mastered it!",
    'Pregunten a su compa\xF1ero: "Have you ever climbed a mountain?".'
  ],
  [
    "oasis_esmeralda",
    "Passive Voice in Present (is made / are recycled)",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "How Glass Is Recycled",
    "Explicamos procesos industriales en ingl\xE9s destacando el material reciclado.",
    'Elige la forma correcta en voz pasiva: "Clean glass bottles ___ recycled into new jars."',
    ["are", "is", "am"],
    0,
    'Ventana para aprender: Como "bottles" est\xE1 en plural, el verbo auxiliar "to be" va en plural: ARE recycled.',
    "Clear process description!",
    'Prueben en singular: "Electricity ___ generated by solar panels" (is).'
  ],
  [
    "diques_flotantes",
    "Connectors of contrast & addition (however, therefore)",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Joining Ideas Smoothly",
    "Unimos dos ideas de un ensayo breve en ingl\xE9s.",
    'Completa con sentido l\xF3gico: "Water is scarce in Cuyo; ___, we must manage every drop carefully."',
    ["THEREFORE (por lo tanto)", "HOWEVER (sin embargo)", "NEVER (nunca)"],
    0,
    'Ventana para aprender: THEREFORE indica consecuencia ("por lo tanto"); HOWEVER introduce contraste ("sin embargo").',
    "Advanced linking words!",
    'Construyan una frase corta usando "because" o "therefore".'
  ],
  [
    "cordillera_cristal",
    "Interpreting charts and percentages in English",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Energy Pie Chart",
    "Un gr\xE1fico en ingl\xE9s muestra el consumo escolar: 60% heating, 25% lighting, 15% computers.",
    "According to the chart, what uses the SMALLEST percentage of electricity?",
    ["Computers (15%)", "Heating (60%)", "Lighting (25%)"],
    0,
    'Ventana para aprender: "Smallest" significa el menor porcentaje (15%), mientras "largest" ser\xEDa el mayor (60%).',
    "Data literacy in English!",
    "\xBFQu\xE9 medida simple reduce el 25% de lighting (iluminaci\xF3n)?"
  ],
  [
    "desierto_secano",
    "Media literacy & fact-checking terms",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Source Check",
    "Aprendemos t\xE9rminos clave para verificar informaci\xF3n en la web en ingl\xE9s.",
    'Si le\xE9s "Verify the reliable source before sharing", \xBFqu\xE9 significa "RELIABLE SOURCE"?',
    ["Fuente confiable", "Noticia graciosa", "Contrase\xF1a secreta"],
    0,
    "Ventana para aprender: RELIABLE = confiable / fidedigno; SOURCE = fuente de informaci\xF3n.",
    "Fact-checker ready!",
    "Siempre miren la direcci\xF3n web (URL) para comprobar si es un sitio confiable."
  ],
  [
    "oasis_esmeralda",
    "Expressing opinions politely",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Debating with Respect",
    "En un debate biling\xFCe escuchamos opiniones diferentes sobre transporte urbano.",
    "\xBFQu\xE9 expresi\xF3n abre un aporte respetuoso en una discusi\xF3n en ingl\xE9s?",
    ['"In my opinion, cycling is great because..."', '"You are completely wrong, be quiet!"', '"Whatever!"'],
    0,
    'Ventana para aprender: "In my opinion..." o "I agree / I partially disagree because..." construyen di\xE1logo maduro.',
    "Respectful communicator!",
    'Prueben decir una opini\xF3n corta empezando con "In my opinion...".'
  ],
  [
    "diques_flotantes",
    "Future dreams & secondary school transition",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Ready for High School!",
    "Escribimos una meta personal en ingl\xE9s al cerrar 7\xB0 grado.",
    "\xBFCu\xE1l mensaje expresa entusiasmo y compromiso para la nueva etapa escolar?",
    [
      '"I want to keep learning, helping others and protecting our oasis!"',
      '"I never want to read a book again!"',
      '"Goodbye forever to curiosity!"'
    ],
    0,
    "Ventana para aprender: Mantener viva la curiosidad y el trabajo colaborativo abre todos los caminos futuros.",
    "Congratulations, Primary Graduates!",
    'D\xEDganse juntos al terminar: "We are Guardians of the Oasis!"'
  ]
];
const CURRICULUM_CYCLE_3 = [
  // 6° Grado (70)
  ...buildGradeAreaChallenges(6, 3, "Matem\xE1tica", "mat", 35, G6_MAT),
  ...buildGradeAreaChallenges(6, 3, "Lengua", "len", 35, G6_LEN),
  ...buildGradeAreaChallenges(6, 3, "Ciencias Sociales y Formaci\xF3n \xC9tica", "soc", 35, G6_SOC),
  ...buildGradeAreaChallenges(6, 3, "Ciencias Naturales", "nat", 35, G6_NAT),
  ...buildGradeAreaChallenges(6, 3, "Educaci\xF3n Art\xEDstica", "art", 35, G6_ART),
  ...buildGradeAreaChallenges(6, 3, "Educaci\xF3n F\xEDsica", "efi", 35, G6_EFI),
  ...buildGradeAreaChallenges(6, 3, "Lengua Extranjera", "ing", 35, G6_ING),
  // 7° Grado (70)
  ...buildGradeAreaChallenges(7, 3, "Matem\xE1tica", "mat", 40, G7_MAT),
  ...buildGradeAreaChallenges(7, 3, "Lengua", "len", 40, G7_LEN),
  ...buildGradeAreaChallenges(7, 3, "Ciencias Sociales y Formaci\xF3n \xC9tica", "soc", 40, G7_SOC),
  ...buildGradeAreaChallenges(7, 3, "Ciencias Naturales", "nat", 40, G7_NAT),
  ...buildGradeAreaChallenges(7, 3, "Educaci\xF3n Art\xEDstica", "art", 40, G7_ART),
  ...buildGradeAreaChallenges(7, 3, "Educaci\xF3n F\xEDsica", "efi", 40, G7_EFI),
  ...buildGradeAreaChallenges(7, 3, "Lengua Extranjera", "ing", 40, G7_ING)
];
export {
  CURRICULUM_CYCLE_3
};
