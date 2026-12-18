import { buildGradeAreaChallenges } from "./curriculum-cycle-1.js";
const G4_MAT = [
  [
    "oasis_esmeralda",
    "Fracciones de uso frecuente",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Riego por Turnos en la Acequia",
    "La compuerta reparte el agua de un tanque de 100 litros entre parcelas del oasis.",
    "Si ya se us\xF3 1/4 del tanque para los frutales y 2/4 para la huerta, \xBFqu\xE9 fracci\xF3n del tanque se utiliz\xF3 en total?",
    ["1/2 del tanque", "3/4 del tanque", "4/4 del tanque"],
    1,
    "Ventana para aprender: Como ambas fracciones est\xE1n en cuartos, sumamos los numeradores: 1/4 + 2/4 = 3/4.",
    "\xA1Exacto! 3/4 del agua fue aprovechada y queda 1/4 de reserva.",
    "Calculen entre los dos cu\xE1ntos litros representan esos 3/4 de 100 litros.",
    { kind: "fractions", items: ["1/4", "+", "2/4", "=", "\xBF?"], caption: "Sum\xE1 cuartos con igual denominador" }
  ],
  [
    "diques_flotantes",
    "Fracciones equivalentes",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Mitades y Cuartos en la Merienda",
    "Repartimos tartas integrales de manzana de Valle de Uco en la escuela.",
    "Si comemos 2 porciones de una tarta cortada en 4 partes iguales (2/4), \xBFa qu\xE9 otra fracci\xF3n equivale?",
    ["1/2 (la mitad)", "1/3", "3/4"],
    0,
    "Ventana para aprender: Dos cuartos cubren exactamente la misma cantidad que una mitad: 2/4 = 1/2.",
    "\xA1Muy bien! 2/4 y 1/2 son fracciones equivalentes.",
    "Dibujen un c\xEDrculo mental y div\xEDdanlo primero en 2 y luego en 4 partes.",
    { kind: "fractions", items: ["2/4", "=", "1/2"] }
  ],
  [
    "cordillera_cristal",
    "Cuerpos geom\xE9tricos",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Cristales en Forma de Prisma",
    "Observamos los bloques minerales y cajas de almacenamiento en el refugio de monta\xF1a.",
    "\xBFQu\xE9 cuerpo geom\xE9trico tiene 6 caras cuadradas todas iguales, como un dado?",
    ["Cubo", "Cilindro", "Cono"],
    0,
    "Ventana para aprender: El cubo es un cuerpo poliedro formado por 6 caras cuadradas iguales y 8 v\xE9rtices.",
    "\xA1Excelente! Reconociste al cubo entre los cuerpos geom\xE9tricos.",
    "Busquen un objeto en el aula que tenga forma de cubo o prisma."
  ],
  [
    "desierto_secano",
    "Operaciones combinadas y m\xFAltiplos",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Frascos de Dulce de Alcayota",
    "Una cooperativa escolar del secano prepara frascos de dulce artesanal para la feria.",
    "Guardaron 24 frascos en 4 cajas con la misma cantidad cada una. Si cada frasco vale $500, \xBFcu\xE1nto cuesta 1 caja?",
    ["$3.000", "$2.500", "$4.000"],
    0,
    "Ventana para aprender: Primero divid\xED 24 \xF7 4 = 6 frascos por caja. Luego multiplic\xE1 6 \xD7 $500 = $3.000.",
    "\xA1Gran c\xE1lculo en dos pasos!",
    "Uno calcula cu\xE1ntos frascos entran en una caja y el otro multiplica por $500."
  ],
  [
    "oasis_esmeralda",
    "\xC1ngulos rectos y agudos",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Esquinas de la Huerta Escolar",
    "Trazamos los canteros de madera de la huerta con una escuadra.",
    "\xBFCu\xE1nto mide un \xE1ngulo RECTO como la esquina de una escuadra o de un cuaderno?",
    ["45\xB0", "90\xB0", "180\xB0"],
    1,
    "Ventana para aprender: Un \xE1ngulo recto mide exactamente 90\xB0 y forma una L perfecta.",
    "\xA1Perfecto! 90\xB0 es la medida exacta del \xE1ngulo recto.",
    "Formen un \xE1ngulo recto (90\xB0) usando sus brazos."
  ],
  [
    "diques_flotantes",
    "N\xFAmeros hasta 100.000",
    "Comunicaci\xF3n",
    "Cultura del Agua",
    "Caudal del Dique Potrerillos",
    "Leemos el cartel informativo del embalse con cifras de cinco d\xEDgitos.",
    '\xBFC\xF3mo se escribe en n\xFAmeros "cuarenta y cinco mil ochocientos veinte"?',
    ["45.820", "45.082", "40.582"],
    0,
    "Ventana para aprender: 45 mil son 45.000; ochocientos veinte son 820. Juntos forman 45.820.",
    "\xA1Lectura y escritura num\xE9rica impecable!",
    "Lean en voz alta qu\xE9 representa el d\xEDgito 8 en ese n\xFAmero."
  ],
  [
    "cordillera_cristal",
    "Per\xEDmetro de pol\xEDgonos",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Marco del Panel Solar",
    "Colocamos burletes protectores alrededor de un panel solar cuadrado de 120 cm de lado.",
    "\xBFCu\xE1ntos cent\xEDmetros de burlete necesitamos para rodear los 4 lados del cuadrado?",
    ["240 cm", "360 cm", "480 cm"],
    2,
    "Ventana para aprender: El per\xEDmetro es la suma de todos los lados: 120 \xD7 4 = 480 cm.",
    "\xA1480 cm exactos para proteger la energ\xEDa solar!",
    "Verifiquen sumando 120 + 120 + 120 + 120."
  ],
  [
    "desierto_secano",
    "Divisi\xF3n con resto",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Semillas en Sobres",
    "Tenemos 38 semillas de algarrobo para repartir en sobres de a 5 semillas.",
    "\xBFCu\xE1ntos sobres completos de 5 semillas armamos y cu\xE1ntas semillas quedan sueltas?",
    ["7 sobres completos y sobran 3", "6 sobres completos y sobran 8", "8 sobres completos y no sobra nada"],
    0,
    "Ventana para aprender: 7 \xD7 5 = 35 semillas en sobres, y 38 - 35 = 3 semillas sueltas (el resto debe ser menor que 5).",
    "\xA1Excelente divisi\xF3n con resto!",
    "Piensen cu\xE1ntas semillas m\xE1s necesitar\xEDan para completar un octavo sobre."
  ],
  [
    "oasis_esmeralda",
    "Medidas de tiempo",
    "Aprender a Aprender",
    "Cultura del Agua",
    "Turnos de Riego Nocturno",
    "El agua corre por la hijuela desde las 18:30 hasta las 20:15.",
    "\xBFCu\xE1nto tiempo estuvo abierta la compuerta de riego?",
    ["1 hora y 15 minutos", "1 hora y 45 minutos", "2 horas y 15 minutos"],
    1,
    "Ventana para aprender: De 18:30 a 19:30 pasa 1 hora. De 19:30 a 20:00 hay 30 min, m\xE1s 15 min = 45 min. Total: 1 h 45 min.",
    "\xA1C\xE1lculo de duraci\xF3n exacto!",
    "Comparen cu\xE1ntos minutos tiene una hora y media."
  ],
  [
    "diques_flotantes",
    "Tablas y gr\xE1ficos simples",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Encuesta de Movilidad Escolar",
    "Registramos c\xF3mo llegan 40 estudiantes a la escuela: 18 caminando, 12 en bici, 10 en colectivo.",
    "Si queremos sumar quienes usan movilidad activa (caminando + bici), \xBFqu\xE9 fracci\xF3n o parte del total representan (30 de 40)?",
    ["1/4 del total", "3/4 del total", "1/2 del total"],
    1,
    "Ventana para aprender: 18 + 12 = 30 de 40 alumnos. Dividiendo ambos por 10 obtenemos 3/4.",
    "\xA1Gran an\xE1lisis de datos escolares!",
    "Cuenten c\xF3mo viene cada uno a su escuela."
  ]
];
const G4_LEN = [
  [
    "oasis_esmeralda",
    "Comprensi\xF3n de leyendas cuyanas",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Leyendas de Nuestras Monta\xF1as",
    "Leemos una leyenda tradicional sobre el origen de los vientos y r\xEDos cordilleranos.",
    "\xBFCu\xE1l es la caracter\xEDstica principal de una leyenda popular?",
    [
      "Es un relato tradicional que explica un fen\xF3meno o lugar real mezclando fantas\xEDa e historia",
      "Es una lista de precios de supermercado",
      "Es un instructivo t\xE9cnico para armar computadoras"
    ],
    0,
    "Ventana para aprender: Las leyendas se transmiten de generaci\xF3n en generaci\xF3n y explican or\xEDgenes de plantas, r\xEDos o cerros de una regi\xF3n.",
    "\xA1Excelente reconocimiento literario!",
    "Recuerden alguna leyenda mendocina que hayan escuchado en casa o en la escuela."
  ],
  [
    "diques_flotantes",
    "Acentuaci\xF3n: agudas, graves y esdr\xFAjulas",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "La Br\xFAjula de las Tildes",
    "Clasificamos palabras de nuestro paisaje seg\xFAn d\xF3nde suena m\xE1s fuerte la s\xEDlaba t\xF3nica.",
    '\xBFPor qu\xE9 la palabra "M\xDASICA" o "\xC1GUILA" siempre lleva tilde?',
    [
      "Porque son palabras esdr\xFAjulas (suenan fuerte en la antepen\xFAltima s\xEDlaba)",
      "Porque terminan en vocal A",
      "Porque empiezan con letra may\xFAscula"
    ],
    0,
    "Ventana para aprender: En espa\xF1ol, TODAS las palabras esdr\xFAjulas (s\xEDlaba fuerte en el 3\xB0 lugar desde el final: M\xDA-si-ca) llevan tilde siempre.",
    "\xA1Regla ortogr\xE1fica dominada!",
    'Separen en s\xEDlabas "\xC1R-BO-LES" y "COR-DI-LLE-RA" para encontrar la s\xEDlaba fuerte.'
  ],
  [
    "desierto_secano",
    "Sustantivos, adjetivos y verbos",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "El Mensaje del Guanaco",
    'Analizamos la oraci\xF3n: "El guanaco veloz cuida el sendero".',
    'En esa oraci\xF3n, \xBFqu\xE9 clase de palabra es "veloz"?',
    ["Un sustantivo propio", "Un adjetivo calificativo", "Un verbo en pasado"],
    1,
    'Ventana para aprender: "Guanaco" es sustantivo, "cuida" es verbo (acci\xF3n) y "veloz" es un adjetivo porque describe c\xF3mo es el guanaco.',
    "\xA1An\xE1lisis gramatical preciso!",
    "Inventen otro adjetivo para describir al guanaco o a la jarilla."
  ],
  [
    "cordillera_cristal",
    "Texto instructivo",
    "Comunicaci\xF3n",
    "Convivencia y Cuidado",
    "Manual del Refugio Andino",
    "Escribimos una gu\xEDa clara para cuidar la mochila en las salidas educativas.",
    "\xBFQu\xE9 elemento es indispensable en un texto instructivo bien organizado?",
    [
      "Pasos ordenados con verbos en imperativo o infinitivo y materiales necesarios",
      "Un di\xE1logo inventado entre extraterrestres",
      "Rimas sin orden alguno"
    ],
    0,
    'Ventana para aprender: Las instrucciones usan pasos numerados y verbos claros ("Llevar...", "Cerrar...", "Evitar...").',
    "\xA1Instrucciones claras y ordenadas!",
    "Red\xE1ctense oralmente 2 instrucciones para cuidar el aula."
  ],
  [
    "oasis_esmeralda",
    "Prefijos y sufijos / familia de palabras",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Familias de Palabras del Agua",
    'Exploramos palabras que nacen de una misma ra\xEDz como "agua" o "riego".',
    '\xBFCu\xE1l de estas palabras NO pertenece a la familia de "AGUA"?',
    ["Aguatero", "Paraguas", "\xC1guila"],
    2,
    "Ventana para aprender: Aguatero y paraguas comparten la ra\xEDz y el significado ligado al agua; \xE1guila es un ave sin relaci\xF3n.",
    "\xA1Gran ojo sem\xE1ntico!",
    'Nombren dos palabras de la familia de "\xE1rbol".'
  ],
  [
    "diques_flotantes",
    "Sin\xF3nimos y ant\xF3nimos en contexto",
    "Comunicaci\xF3n",
    "Convivencia y Cuidado",
    "Evitar Repeticiones al Escribir",
    'Revisamos un cuento sobre el dique donde aparece muchas veces la palabra "hermoso".',
    '\xBFQu\xE9 palabra funciona como SIN\xD3NIMO adecuado para reemplazar "hermoso paisaje" sin cambiar el sentido?',
    ["Bello paisaje", "\xC1spero paisaje", "Oscuro paisaje"],
    0,
    "Ventana para aprender: Los sin\xF3nimos tienen significado parecido y ayudan a enriquecer nuestros textos evitando repetir palabras.",
    "\xA1Vocabulario enriquecido!",
    'Piensen un sin\xF3nimo de "caminar" y otro de "contento".'
  ],
  [
    "desierto_secano",
    "Di\xE1logo teatral y raya de di\xE1logo",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Guion de la Reserva Natural",
    "Preparamos una obra corta entre una visitante y la guardaparque del secano.",
    "\xBFQu\xE9 signo de puntuaci\xF3n se coloca delante de lo que habla cada personaje en un cuento o di\xE1logo?",
    ["La raya de di\xE1logo (\u2014)", "El signo de porcentaje (%)", "La barra inclinada (/)"],
    0,
    "Ventana para aprender: En nuestra lengua, la raya (\u2014) marca el inicio de cada intervenci\xF3n de un personaje.",
    "\xA1Perfecto uso de la raya de di\xE1logo!",
    "Lean en voz alta un di\xE1logo breve haciendo dos voces distintas."
  ],
  [
    "cordillera_cristal",
    "Uso de B y V en terminaciones",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Bit\xE1cora de Viaje por Alta Monta\xF1a",
    "Escribimos en pasado las acciones del viaje: caminar, observar, cuidar.",
    '\xBFC\xF3mo se escriben correctamente los verbos terminados en -aba del pasado, como "caminaba" o "observaba"?',
    ["Siempre con B", "Siempre con V", "A veces con B y a veces con V"],
    0,
    "Ventana para aprender: Todas las formas del pret\xE9rito imperfecto de verbos terminados en -ar se escriben con B: caminaba, jug\xE1bamos, miraban.",
    "\xA1Ortograf\xEDa segura!",
    'Conjuguen con -aba el verbo "explorar".'
  ],
  [
    "oasis_esmeralda",
    "Noticia escolar: partes principales",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "El Diario Mural del Oasis",
    "Publicamos una noticia sobre la plantaci\xF3n de 30 \xE1rboles en el patio.",
    "\xBFQu\xE9 parte de la noticia resume brevemente de qu\xE9 trata todo el hecho en letras grandes arriba?",
    ["El titular", "La firma del fot\xF3grafo", "El \xEDndice final"],
    0,
    "Ventana para aprender: El titular llama la atenci\xF3n y sintetiza el n\xFAcleo de la noticia, seguido por la volanta, copete y cuerpo.",
    "\xA1Excelente lectura period\xEDstica!",
    "Inventen un titular atractivo para esta partida del juego."
  ],
  [
    "diques_flotantes",
    "P\xE1rrafo y punto y aparte",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Ordenando Ideas por P\xE1rrafos",
    "Leemos un folleto tur\xEDstico de Mendoza con tres temas distintos: relieve, r\xEDos y cultura.",
    "\xBFCu\xE1ndo conviene usar punto y aparte para empezar un nuevo p\xE1rrafo?",
    [
      "Cuando cambiamos de tema o pasamos a desarrollar otra idea principal",
      "Despu\xE9s de cada palabra suelta",
      "Solo al final de la \xFAltima hoja del libro"
    ],
    0,
    "Ventana para aprender: Cada p\xE1rrafo desarrolla una idea o subtema; el punto y aparte organiza visualmente y da claridad al lector.",
    "\xA1Redacci\xF3n organizada y clara!",
    "Cuenten cu\xE1ntos p\xE1rrafos tiene una p\xE1gina corta de su libro favorito."
  ]
];
const G4_SOC = [
  [
    "desierto_secano",
    "Pueblos Originarios de Cuyo: Los Huarpes",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Ingenier\xEDa Huarpe del Agua",
    "En las antiguas lagunas de Guanacache, el pueblo Huarpe desarroll\xF3 t\xE9cnicas asombrosas de convivencia con el ambiente.",
    "\xBFC\xF3mo lograron los Huarpes cultivar ma\xEDz y zapallo aprovechando el agua de los r\xEDos mendocinos?",
    [
      "Construyendo una red de canales y acequias para regar las tierras",
      "Importando agua en barcos desde otro continente",
      "Usando bombas el\xE9ctricas modernas"
    ],
    0,
    "Ventana para aprender: Antes de la llegada espa\xF1ola, los Huarpes trazaron acequias (como el cacique Guaymall\xE9n) que hoy siguen siendo base del riego.",
    "\xA1Sabidur\xEDa ancestral reconocida!",
    "Conversen sobre qu\xE9 otros pueblos habitaron el sur de Mendoza (como los Pehuenches)."
  ],
  [
    "oasis_esmeralda",
    "Artesan\xEDas y vida cotidiana huarpe",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Cester\xEDa con Totora y Junco",
    "En las lagunas de Guanacache, las comunidades aprovechaban las plantas acu\xE1ticas para navegar y guardar alimentos.",
    "\xBFQu\xE9 material vegetal de la laguna usaban los Huarpes para tejer cestos impermeables y balsas?",
    ["Totora y junco", "Acero inoxidable", "Cemento armado"],
    0,
    "Ventana para aprender: Con totora tej\xEDan balsas livianas y canastas tan apretadas que hasta pod\xEDan transportar agua sin perderla.",
    "\xA1Gran conocimiento cultural de Cuyo!",
    "Imaginen c\xF3mo flotaba una balsa liviana hecha de haces de totora atados."
  ],
  [
    "diques_flotantes",
    "\xC9poca colonial y fundaci\xF3n de Mendoza",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Plaza Fundacional y Cabildo",
    "Viajamos en el tiempo hasta 1561 para entender c\xF3mo se organizaban las primeras ciudades coloniales.",
    "\xBFAlrededor de qu\xE9 espacio central se ubicaban el Cabildo, la iglesia y las viviendas principales en las ciudades coloniales?",
    ["La Plaza Mayor (hoy \xE1rea fundacional)", "Un aeropuerto internacional", "Una autopista elevada"],
    0,
    "Ventana para aprender: En la \xE9poca colonial, la vida c\xEDvica y comercial giraba en torno a la Plaza Mayor (en Mendoza, actual Plaza Pedro del Castillo).",
    "\xA1Historia mendocina en contexto!",
    "\xBFConocen alguna plaza hist\xF3rica de su departamento?"
  ],
  [
    "cordillera_cristal",
    "Geograf\xEDa de Mendoza: 3 ambientes",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Monta\xF1a, Oasis y Llanura Seca",
    "Observamos desde la cumbre todo el mapa f\xEDsico de nuestra provincia.",
    "\xBFEn qu\xE9 zona de Mendoza se concentra la mayor parte de la poblaci\xF3n y los cultivos bajo riego?",
    ["En los oasis irrigados por r\xEDos cordilleranos", "En los glaciares a 6.000 metros de altura", "En el fondo del oc\xE9ano Pac\xEDfico"],
    0,
    "Ventana para aprender: Aunque solo cerca del 3% al 4% del territorio son oasis, all\xED vive y produce la mayor\xEDa de la poblaci\xF3n gracias al riego.",
    "\xA1Lectura territorial excelente!",
    "Nombren los tres grandes oasis de Mendoza (Norte, Valle de Uco y Sur)."
  ],
  [
    "oasis_esmeralda",
    "Departamentos y l\xEDmites de Mendoza",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Los 18 Departamentos",
    "Repasamos el mapa pol\xEDtico de la provincia y sus vecinos.",
    "\xBFQu\xE9 pa\xEDs limita con Mendoza hacia el oeste, cruzando la Cordillera de los Andes?",
    ["Chile", "Brasil", "Uruguay"],
    0,
    "Ventana para aprender: Al oeste de nuestra cordillera se encuentra Chile; al norte San Juan; al este San Luis y La Pampa; y al sur Neuqu\xE9n.",
    "\xA1Excelente orientaci\xF3n geogr\xE1fica!",
    "Busquen los puntos cardinales Norte, Sur, Este y Oeste en el mapa."
  ],
  [
    "desierto_secano",
    "El Ej\xE9rcito de los Andes y El Plumerillo",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Solidaridad en el Campamento",
    "En 1817 el pueblo cuyano colabor\xF3 intensamente con Jos\xE9 de San Mart\xEDn para cruzar los Andes.",
    "\xBFC\xF3mo particip\xF3 la comunidad mendocina en la preparaci\xF3n del Ej\xE9rcito de los Andes?",
    [
      "Aportando trabajo, confecci\xF3n de uniformes (como las Patricias Mendocinas), v\xEDveres y herraduras",
      "Comprando boletos de tren bala",
      "Esperando sin hacer nada"
    ],
    0,
    "Ventana para aprender: Hombres y mujeres de Mendoza cosieron banderas y abrigos, fundieron ca\xF1ones con Fray Luis Beltr\xE1n y donaron recursos.",
    "\xA1Valoramos la construcci\xF3n colectiva de nuestra historia!",
    "Conversen sobre qu\xE9 significa trabajar unidos por el bien com\xFAn."
  ],
  [
    "diques_flotantes",
    "Actividades econ\xF3micas: vitivinicultura y fruticultura",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Trabajo Rural y Urbano",
    "Seguimos el recorrido de la uva, el olivo y los duraznos desde la finca hasta la mesa.",
    "\xBFQu\xE9 diferencia existe entre una materia prima agr\xEDcola y un producto elaborado?",
    [
      "La materia prima se obtiene directamente del campo (ej. aceituna) y el producto elaborado se transforma (ej. aceite de oliva)",
      "Son exactamente lo mismo sin cambios",
      "La materia prima se fabrica solo con pl\xE1stico"
    ],
    0,
    "Ventana para aprender: Del circuito productivo nacen materias primas (uva, tomate, fruta) que en f\xE1bricas o bodegas pasan a ser productos elaborados.",
    "\xA1Comprendiste el circuito productivo!",
    "Den un ejemplo de materia prima de Mendoza y su producto elaborado."
  ],
  [
    "cordillera_cristal",
    "Pasos cordilleranos e integraci\xF3n",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "El Paso Cristo Redentor",
    "Camiones y viajeros atraviesan los t\xFAneles de alta monta\xF1a cuidando la seguridad.",
    "\xBFPor qu\xE9 en invierno a veces se cierra temporalmente el Paso Internacional hacia Chile?",
    [
      "Por temporales de nieve y hielo que ponen en riesgo la seguridad vial en alta monta\xF1a",
      "Porque se acaba el aire en verano",
      "Porque la monta\xF1a cambia de pa\xEDs"
    ],
    0,
    "Ventana para aprender: En invierno las nevadas y el viento blanco reducen la visibilidad y congelan la ruta; cerrar el paso protege vidas.",
    "\xA1Seguridad y geograf\xEDa integradas!",
    "\xBFQu\xE9 precauciones hay que llevar si se viaja a la monta\xF1a en invierno?"
  ],
  [
    "oasis_esmeralda",
    "Normas de convivencia y derechos del ni\xF1o",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Acuerdos de Convivencia del Grado",
    "En cuarto grado armamos juntos las reglas para tratarnos con respeto en el aula y en los juegos.",
    "Cuando surge un conflicto en el recreo, \xBFcu\xE1l es la v\xEDa m\xE1s justa y democr\xE1tica para resolverlo?",
    [
      "Dialogar escuchando a todas las partes y buscar acuerdos respetuosos",
      "Imponer por la fuerza lo que dice el que grita m\xE1s fuerte",
      "Excluir del juego al compa\xF1ero sin escucharlo"
    ],
    0,
    "Ventana para aprender: El di\xE1logo respetuoso y los acuerdos comunes garantizan los derechos de todos.",
    "\xA1Convivencia democr\xE1tica en pr\xE1ctica!",
    "Compartan una palabra amable que ayude a calmar una discusi\xF3n."
  ],
  [
    "desierto_secano",
    "Seguridad vial para ciclistas y pasajeros",
    "Compromiso y Responsabilidad",
    "Educaci\xF3n Vial",
    "Casco y Cintur\xF3n Obligatorios",
    "Al salir de excursi\xF3n por las rutas del departamento repasamos las reglas de viaje.",
    "\xBFCu\xE1l de estas medidas es obligatoria y salva vidas al viajar en auto o bicicleta?",
    [
      "Usar cintur\xF3n de seguridad en el auto y casco abrochado en bicicleta",
      "Sacar los brazos por la ventanilla",
      "Viajar de pie entre los asientos"
    ],
    0,
    "Ventana para aprender: Tanto en asientos delanteros como traseros el cintur\xF3n es obligatorio, y en bici el casco y luces protegen ante cualquier ca\xEDda.",
    "\xA1Guardi\xE1n vial ejemplar!",
    "Verifiquen si recuerdan ponerse el cintur\xF3n siempre en cada viaje."
  ]
];
const G4_NAT = [
  [
    "cordillera_cristal",
    "Fuerzas magn\xE9ticas",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Br\xFAjula en la Monta\xF1a",
    "Para orientarnos entre la niebla andina probamos qu\xE9 objetos interact\xFAan con un im\xE1n.",
    "\xBFQu\xE9 material es atra\xEDdo por la fuerza magn\xE9tica de un im\xE1n y permite separar residuos met\xE1licos?",
    ["Hierro y acero", "Vidrio transparente", "Pl\xE1stico reciclable"],
    0,
    "Ventana para aprender: Los imanes atraen materiales ferromagn\xE9ticos como hierro y acero, pero no atraen vidrio, madera ni pl\xE1stico.",
    "\xA1Correcto! As\xED funcionan tambi\xE9n las plantas de separaci\xF3n para reciclaje.",
    "Mencionen dos objetos de hierro que vean cerca."
  ],
  [
    "oasis_esmeralda",
    "Materiales renovables y reciclaje",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Las 3R en la Escuela",
    "Separamos los residuos del aula para reducir lo que va al basural.",
    'Si llev\xE1s tu propia botella reutilizable en lugar de comprar una botella descartable cada d\xEDa, \xBFqu\xE9 "R" est\xE1s aplicando primero?',
    ["Reducir (y Reutilizar)", "Romper", "Rellenar el r\xEDo"],
    0,
    "Ventana para aprender: Reducir la cantidad de envases de un solo uso y reutilizar botellas ahorra energ\xEDa, agua y contaminaci\xF3n.",
    "\xA1Excelente h\xE1bito sustentable!",
    "Cuenten qu\xE9 residuos pueden ir a una compostera escolar."
  ],
  [
    "diques_flotantes",
    "Propiedades de los materiales: conductores t\xE9rmicos",
    "Aprender a Aprender",
    "Energ\xEDas Renovables",
    "Ollas y Mangos en la Cocina",
    "Observamos por qu\xE9 las ollas son de metal pero sus asas suelen ser de madera o baquelita.",
    "\xBFPara qu\xE9 se fabrican los mangos de las ollas con madera o pl\xE1stico aislante?",
    [
      "Porque son aislantes t\xE9rmicos y evitan que el calor pase r\xE1pido a nuestras manos",
      "Porque pesan 50 kilos m\xE1s",
      "Porque conducen electricidad m\xE1s r\xE1pido"
    ],
    0,
    "Ventana para aprender: Los metales conducen muy bien el calor, mientras que la madera y ciertos pl\xE1sticos act\xFAan como aislantes t\xE9rmicos.",
    "\xA1Ciencia cotidiana bien explicada!",
    "\xBFQu\xE9 otros materiales mantienen el calor o el fr\xEDo en un termo?"
  ],
  [
    "desierto_secano",
    "Adaptaciones de seres vivos al secano",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Espinas en Lugar de Hojas Anchas",
    "En el secano mendocino las plantas casi no reciben lluvia durante meses.",
    "\xBFPor qu\xE9 los cactus y tunas transformaron sus hojas en espinas y tienen tallos gruesos?",
    [
      "Para evitar perder agua por transpiraci\xF3n y almacenar humedad adentro",
      "Para atrapar nieve marina",
      "Para volar con el viento Zonda"
    ],
    0,
    "Ventana para aprender: Las hojas anchas pierden mucha agua; las espinas reducen la evaporaci\xF3n y protegen el agua almacenada en el tallo.",
    "\xA1Adaptaci\xF3n biol\xF3gica comprendida!",
    "Comparen las hojas de un \xE1lamo del oasis con las espinas de un cactus."
  ],
  [
    "oasis_esmeralda",
    "Clasificaci\xF3n de vertebrados e invertebrados",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Fauna con y sin Columna Vertebral",
    "Observamos un c\xF3ndor andino, un sapo de acequia y un escarabajo del jard\xEDn.",
    "\xBFCu\xE1l de estos animales es INVERTEBRADO porque no tiene esqueleto interno ni columna vertebral?",
    ["El escarabajo", "El c\xF3ndor andino", "El sapo"],
    0,
    "Ventana para aprender: Aves, anfibios, peces, reptiles y mam\xEDferos son vertebrados. Insectos y ar\xE1cnidos son invertebrados.",
    "\xA1Clasificaci\xF3n zool\xF3gica perfecta!",
    "Nombren 2 animales vertebrados que vivan en Mendoza."
  ],
  [
    "cordillera_cristal",
    "Fuerza de gravedad y rozamiento",
    "Pensamiento Cr\xEDtico",
    "Educaci\xF3n Vial",
    "Frenado sobre Ripio y Asfalto",
    "Probamos c\xF3mo ruedan una bolita y un trineo sobre superficies lisas o rugosas.",
    "\xBFPor qu\xE9 una bicicleta se detiene m\xE1s lento sobre hielo o arena suelta que sobre pavimento seco?",
    [
      "Porque hay menor fuerza de rozamiento (fricci\xF3n) entre la rueda y el suelo",
      "Porque desaparece la gravedad en invierno",
      "Porque la rueda se vuelve magn\xE9tica"
    ],
    0,
    "Ventana para aprender: El rozamiento es la fuerza de contacto que se opone al movimiento; sobre hielo disminuye mucho, por eso hay que ir m\xE1s despacio.",
    "\xA1F\xEDsica y prevenci\xF3n vial conectadas!",
    "Prueben deslizar suavemente la palma sobre la mesa y sobre una hoja de papel."
  ],
  [
    "diques_flotantes",
    "Locomoci\xF3n y sost\xE9n en humanos",
    "Comunicaci\xF3n",
    "Alimentaci\xF3n Saludable",
    "Huesos, M\xFAsculos y Articulaciones",
    "Para correr y saltar necesitamos un sistema que nos sostenga y d\xE9 movimiento.",
    "\xBFC\xF3mo se llaman las uniones entre dos o m\xE1s huesos que nos permiten flexionar rodillas, codos y mu\xF1ecas?",
    ["Articulaciones", "Neuronas", "Ra\xEDces"],
    0,
    "Ventana para aprender: Los huesos dan sost\xE9n, los m\xFAsculos tiran para generar movimiento y las articulaciones (como codo y rodilla) permiten doblar.",
    "\xA1Anatom\xEDa b\xE1sica lograda!",
    "Muevan suavemente las articulaciones de mu\xF1ecas y tobillos."
  ],
  [
    "desierto_secano",
    "La Tierra y la prevenci\xF3n s\xEDsmica en Mendoza",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Mochila de Emergencia Escolar",
    "Mendoza est\xE1 en una zona s\xEDsmica activa junto a los Andes, por eso practicamos simulacros.",
    "Durante un sismo fuerte en la escuela, \xBFcu\xE1l es el orden seguro de acci\xF3n?",
    [
      "Mantener la calma, agacharse-cubrirse-agarrarse lejos de vidrios y luego evacuar ordenadamente al punto seguro",
      "Correr empujando por las escaleras mientras tiembla",
      "Quedarse mirando pegado a las ventanas grandes"
    ],
    0,
    "Ventana para aprender: Durante el movimiento nos protegemos de objetos que puedan caer; al cesar, evacuamos con calma al patio seguro.",
    "\xA1Cultura de prevenci\xF3n s\xEDsmica mendocina!",
    "Ubiquen cu\xE1l es la zona segura m\xE1s cercana en su lugar actual."
  ],
  [
    "oasis_esmeralda",
    "Los hongos y microorganismos descomponedores",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "\xBFQu\xE9 pasa en el Compost?",
    "En la huerta enterramos c\xE1scaras de frutas y hojas secas para hacer abono natural.",
    "\xBFQu\xE9 funci\xF3n cumplen bacterias y hongos descomponedores en el compost y en la naturaleza?",
    [
      "Transforman restos org\xE1nicos en nutrientes f\xE9rtiles para las plantas nuevas",
      "Convierten las hojas en pl\xE1stico duro",
      "Destruyen todas las piedras de la cordillera"
    ],
    0,
    "Ventana para aprender: Los descomponedores reciclan la materia org\xE1nica devolviendo minerales y fertilidad al suelo.",
    "\xA1Ciclo de la materia comprendido!",
    "Mencionen qu\xE9 s\xED puede ponerse en un compost (c\xE1scaras, yerba, hojas)."
  ],
  [
    "diques_flotantes",
    "Polos magn\xE9ticos: atracci\xF3n y repulsi\xF3n",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Imanes Frente a Frente",
    "Acercamos dos imanes por sus extremos pintados de Norte y Sur.",
    "\xBFQu\xE9 sucede cuando enfrentamos dos polos IGUALES de un im\xE1n (Norte con Norte o Sur con Sur)?",
    ["Se repelen (se empujan hacia afuera)", "Se atraen y se pegan fuerte", "Se derriten"],
    0,
    "Ventana para aprender: En magnetismo, los polos opuestos (Norte-Sur) se atraen, y los polos iguales (Norte-Norte) se repelen.",
    "\xA1Ley del magnetismo superada!",
    "\xBFSab\xEDan que los trenes de levitaci\xF3n magn\xE9tica usan esta fuerza de repulsi\xF3n?"
  ]
];
const G4_ART = [
  [
    "oasis_esmeralda",
    "Artes Visuales: valor lum\xEDnico",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Luces y Sombras del Cerro",
    "Pintamos el Cerro de la Gloria mezclando azul ultramar con blanco o con negro.",
    "Si le agregamos BLANCO a un color puro para aclarar la parte iluminada por el sol, \xBFqu\xE9 estamos cambiando?",
    ["El valor (luminosidad) del color hacia tonos claros", "La temperatura del agua", "El ritmo musical"],
    0,
    "Ventana para aprender: En artes visuales, agregar blanco sube el valor (tinte claro) y agregar negro o su complementario genera sombra.",
    "\xA1Mirada pl\xE1stica refinada!",
    "Observen c\xF3mo cambia el color de un \xE1rbol al sol y en la sombra."
  ],
  [
    "diques_flotantes",
    "M\xFAsica: familias de instrumentos",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Orquesta Cuyana en el Dique",
    "Escuchamos cuecas y tonadas mendocinas interpretadas con guitarra, bombo y quena.",
    "\xBFA qu\xE9 familia pertenece la GUITARRA criolla que suena rasgueando cuerdas tensadas?",
    ["Cord\xF3fonos (instrumentos de cuerda)", "Aer\xF3fonos (viento)", "Membran\xF3fonos (parche)"],
    0,
    "Ventana para aprender: La guitarra produce sonido al vibrar sus 6 cuerdas (cord\xF3fono); la quena por aire (aer\xF3fono) y el bombo por parche.",
    "\xA1O\xEDdo musical atento!",
    "Imiten juntos el rasgueo de una guitarra y el toque de un bombo."
  ],
  [
    "desierto_secano",
    "Artes Visuales: motivos geom\xE9tricos huarpes",
    "Trabajo con otros",
    "Yo Amo Mendoza",
    "Guardas en Cer\xE1mica Ancestral",
    "Decoramos vasijas de arcilla inspiradas en las guardas geom\xE9tricas originarias de Cuyo.",
    "\xBFQu\xE9 principio visual usamos al repetir tri\xE1ngulos y escalonados ordenadamente alrededor de una vasija?",
    ["Ritmo visual y simetr\xEDa", "Desorden aleatorio", "Perspectiva a\xE9rea"],
    0,
    "Ventana para aprender: La repetici\xF3n ordenada de formas y colores crea ritmo visual, muy presente en textiles y cer\xE1micas de Cuyo.",
    "\xA1Arte ancestral y geometr\xEDa unidos!",
    "Dibujen en el aire una guarda repetida de tri\xE1ngulo-c\xEDrculo-tri\xE1ngulo."
  ],
  [
    "cordillera_cristal",
    "Teatro: conflicto y rol dram\xE1tico",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Escena en el Refugio",
    "Improvisamos una peque\xF1a escena donde dos andinistas pierden el mapa.",
    "En teatro, \xBFqu\xE9 elemento hace que la historia avance y resulte interesante para el p\xFAblico?",
    [
      "El conflicto (un problema u objetivo que los personajes intentan resolver)",
      "Quedarse en silencio mirando el techo",
      "Leer el diccionario al rev\xE9s"
    ],
    0,
    "Ventana para aprender: Sin conflicto (un obst\xE1culo o desacuerdo) no hay acci\xF3n dram\xE1tica; los personajes act\xFAan para resolverlo.",
    "\xA1Gran comprensi\xF3n teatral!",
    "Improvisen en 10 segundos c\xF3mo pedir ayuda amablemente en una escena."
  ],
  [
    "oasis_esmeralda",
    "Danza: desplazamiento en el espacio total y parcial",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Pa\xF1uelos al Viento en la Cueca",
    "Bailamos una ronda folcl\xF3rica respetando las distancias con los compa\xF1eros.",
    "Cuando un bailar\xEDn gira en su propio lugar sin trasladarse por el sal\xF3n, \xBFqu\xE9 espacio utiliza?",
    ["Espacio parcial (kinesfera personal)", "Espacio a\xE9reo exterior", "Escenario subterr\xE1neo"],
    0,
    "Ventana para aprender: El espacio parcial rodea nuestro cuerpo en el lugar; el espacio total es el recorrido amplio por toda la sala.",
    "\xA1Dominio corporal y espacial!",
    "Hagan un giro suave en su propio espacio personal."
  ],
  [
    "diques_flotantes",
    "Artes Visuales: colores c\xE1lidos y fr\xEDos",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Oto\xF1o Mendocino vs. Cordillera Invernal",
    "Preparamos dos paisajes: una alameda en oto\xF1o y un glaciar en invierno.",
    "\xBFQu\xE9 grupo de colores transmite sensaci\xF3n de calor y sol oto\xF1al?",
    ["Rojos, naranjas y amarillos (colores c\xE1lidos)", "Azules, celestes y violetas azulados", "Grises neutros"],
    0,
    "Ventana para aprender: Los colores c\xE1lidos (amarillo, naranja, rojo) remiten al sol y al fuego; los fr\xEDos (azul, cian, verde azulado) al agua y hielo.",
    "\xA1Paleta expresiva dominada!",
    "\xBFDe qu\xE9 color se ponen las hojas de los \xE1lamos mendocinos en oto\xF1o?"
  ],
  [
    "desierto_secano",
    "M\xFAsica: comp\xE1s y pulso en folklore",
    "Trabajo con otros",
    "Yo Amo Mendoza",
    "Palmas para el Gato Cuyano",
    "Acompa\xF1amos una canci\xF3n folcl\xF3rica siguiendo el latido constante de la m\xFAsica.",
    "\xBFC\xF3mo se llama el latido regular y constante que seguimos al marcar con las palmas una canci\xF3n?",
    ["El pulso musical", "El volumen m\xE1ximo", "La partitura muda"],
    0,
    "Ventana para aprender: El pulso es como el reloj interno constante de la m\xFAsica, sobre el cual se apoyan las figuras r\xEDtmicas.",
    "\xA1Excelente sentido r\xEDtmico!",
    "Marquen juntos 8 pulsos parejos con palmas suaves."
  ],
  [
    "cordillera_cristal",
    "Artes Visuales: collage y texturas t\xE1ctiles",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "Relieve con Materiales Reutilizados",
    "Creamos una maqueta de los Andes pegando cart\xF3n corrugado, hojas secas y arena.",
    "Cuando podemos sentir al tacto lo rugoso del cart\xF3n o lo suave del algod\xF3n en una obra, hablamos de:",
    ["Textura t\xE1ctil", "Sonido agudo", "Perspectiva lineal"],
    0,
    "Ventana para aprender: La textura visual solo se ve, mientras que la textura t\xE1ctil tiene relieve real que se percibe al tocar.",
    "\xA1Creaci\xF3n tridimensional valorada!",
    "Toquen dos superficies distintas cerca suyo y descr\xEDbanlas (lisa / rugosa)."
  ],
  [
    "oasis_esmeralda",
    "Teatro: expresi\xF3n vocal y gestual",
    "Comunicaci\xF3n",
    "Convivencia y Cuidado",
    "Contar sin Gritar",
    "Queremos interpretar a un gigante amable y a un duende t\xEDmido de las acequias.",
    "\xBFQu\xE9 recursos usa un actor o actriz para diferenciar claramente a dos personajes distintos?",
    [
      "Cambiar la postura corporal, los gestos faciales y el tono/ritmo de la voz",
      "Ponerse de espaldas al p\xFAblico todo el tiempo",
      "Hablar exactamente igual sin moverse"
    ],
    0,
    "Ventana para aprender: Cuerpo, gesto, mirada y matices de voz construyen personajes vivos y expresivos.",
    "\xA1Actuaci\xF3n expresiva lograda!",
    'Prueben decir "\xA1Cuidemos el oasis!" con voz suave de duende y luego grave de monta\xF1a.'
  ],
  [
    "diques_flotantes",
    "M\xFAsica: timbre de los instrumentos",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Adivinar con los Ojos Cerrados",
    "Dos instrumentos tocan exactamente la misma nota musical al mismo volumen: una flauta y un viol\xEDn.",
    "\xBFQu\xE9 cualidad del sonido nos permite distinguir que uno es flauta y otro viol\xEDn?",
    ["El timbre", "La altura", "La duraci\xF3n"],
    0,
    'Ventana para aprender: El timbre es la "huella digital" o color sonoro propio de cada voz o instrumento.',
    "\xA1O\xEDdo anal\xEDtico de m\xFAsico!",
    "Prueben reconocer qui\xE9n habla en el grupo sin mirar."
  ]
];
const G4_EFI = [
  [
    "oasis_esmeralda",
    "Deportes cooperativos y reglas",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Pases en Equipo sin Exclusi\xF3n",
    "Jugamos un partido modificado donde todo el equipo debe tocar la pelota antes de convertir.",
    "\xBFPor qu\xE9 los juegos con reglas cooperativas fortalecen el aprendizaje grupal?",
    [
      "Porque promueven que todos participen, se pasen la pelota y respeten los acuerdos",
      "Porque permiten empujar sin reglas",
      "Porque juega una sola persona todo el partido"
    ],
    0,
    "Ventana para aprender: En Educaci\xF3n F\xEDsica el juego cooperativo valora incluir a todos los compa\xF1eros y cumplir las reglas acordadas.",
    "\xA1Juego limpio y solidario!",
    "Acuerden un saludo de aliento antes de empezar cualquier juego."
  ],
  [
    "diques_flotantes",
    "Habilidades motoras combinadas",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Correr, Saltar y Lanzar",
    "En la posta del dique combinamos carrera corta, salto de aros y lanzamiento de precisi\xF3n.",
    "\xBFQu\xE9 acci\xF3n ayuda a aterrizar con seguridad despu\xE9s de un salto hacia adelante?",
    [
      "Flexionar suavemente rodillas y tobillos apoyando primero la punta del pie",
      "Caer con las piernas r\xEDgidas y trabadas",
      "Mirar hacia atr\xE1s en el aire"
    ],
    0,
    "Ventana para aprender: Amortiguar el salto flexionando rodillas y tobillos protege las articulaciones y da mejor equilibrio.",
    "\xA1T\xE9cnica motora segura!",
    "Practiquen un peque\xF1o salto en el lugar cayendo suave sin hacer ruido."
  ],
  [
    "desierto_secano",
    "Hidrataci\xF3n y actividad f\xEDsica en clima seco",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Tomar Agua Antes de Tener Sed",
    "Jugamos al aire libre en el clima seco de Mendoza.",
    "\xBFCu\xE1l es la mejor bebida para hidratarse antes, durante y despu\xE9s de Educaci\xF3n F\xEDsica?",
    ["Agua segura", "Gaseosas muy azucaradas", "Caf\xE9 caliente"],
    0,
    "Ventana para aprender: El agua segura repone exactamente lo que pierde el cuerpo al transpirar sin sumar az\xFAcares innecesarios.",
    "\xA1Hidrataci\xF3n saludable de Guardi\xE1n!",
    "Recuerden llevar su botellita de agua reutilizable a clase."
  ],
  [
    "cordillera_cristal",
    "Entrada en calor y vuelta a la calma",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Preparar el Cuerpo para Jugar",
    "Antes de iniciar la caminata r\xE1pida por el sendero hacemos movilidad articular y trote suave.",
    "\xBFPara qu\xE9 sirve realizar la entrada en calor al comienzo de la clase?",
    [
      "Para preparar m\xFAsculos, coraz\xF3n y articulaciones y prevenir lesiones",
      "Para cansarse antes de empezar el juego",
      "Para no tomar agua en todo el d\xEDa"
    ],
    0,
    "Ventana para aprender: La entrada en calor eleva gradualmente la temperatura corporal y mejora la coordinaci\xF3n.",
    "\xA1Cuidado corporal inteligente!",
    "\xBFQu\xE9 sienten en el coraz\xF3n despu\xE9s de correr un minuto? Late m\xE1s r\xE1pido para llevar ox\xEDgeno."
  ],
  [
    "oasis_esmeralda",
    "Respiraci\xF3n consciente al finalizar",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Vuelta a la Calma bajo los \xC1lamos",
    "Terminamos un juego intenso de persecuci\xF3n y volvemos al aula.",
    "\xBFQu\xE9 ejercicio ayuda a bajar las pulsaciones y relajarse despu\xE9s de correr?",
    [
      "Caminar lento inhalando profundo por la nariz y exhalando suave por la boca",
      "Seguir haciendo piques m\xE1ximos contra la pared",
      "Aguantar la respiraci\xF3n 1 minuto"
    ],
    0,
    "Ventana para aprender: La vuelta a la calma con respiraci\xF3n lenta normaliza el ritmo card\xEDaco y prepara la concentraci\xF3n.",
    "\xA1Excelente autorregulaci\xF3n!",
    "Hagan 3 respiraciones lentas inflando el abdomen como un globo."
  ],
  [
    "diques_flotantes",
    "Orientaci\xF3n espacial y trayectorias",
    "Resoluci\xF3n de Problemas",
    "Educaci\xF3n Vial",
    "Esquivar Obst\xE1culos con Seguridad",
    "Circulamos en un circuito de conos manteniendo distancia de los compa\xF1eros.",
    "Cuando corremos o andamos en bici en grupo, \xBFhacia d\xF3nde debemos mirar principalmente?",
    [
      "Hacia adelante y alrededor (visi\xF3n perif\xE9rica) para anticipar cruces y no chocar",
      "Todo el tiempo hacia los cordones de las zapatillas",
      "Con los ojos cerrados"
    ],
    0,
    "Ventana para aprender: Anticipar las trayectorias propias y ajenas evita colisiones en el patio y en la ciclov\xEDa.",
    "\xA1Visi\xF3n espacial activa!",
    "Mencionen qu\xE9 distancia segura dejan al andar en bicicleta detr\xE1s de un amigo."
  ],
  [
    "desierto_secano",
    "Equilibrio din\xE1mico y est\xE1tico",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "El Puente del Algarrobo",
    "Cruzamos una l\xEDnea angosta en el piso llevando un objeto liviano sin caer.",
    "\xBFQu\xE9 parte del cuerpo nos ayuda mucho a mantener el equilibrio al caminar por una l\xEDnea?",
    [
      "Abrir ligeramente los brazos a los lados y fijar la vista en un punto adelante",
      "Cruzar las piernas mientras saltamos",
      "Mirar dando vueltas la cabeza"
    ],
    0,
    "Ventana para aprender: Bajar un poco el centro de gravedad y abrir los brazos aumenta la estabilidad corporal.",
    "\xA1Equilibrio de acr\xF3bata cuyano!",
    "Prueben mantenerse 5 segundos en un solo pie con los brazos abiertos."
  ],
  [
    "cordillera_cristal",
    "Actividades en el ambiente natural",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Senderismo sin Dejar Huella",
    "Salimos de caminata educativa por el piedemonte mendocino.",
    "\xBFCu\xE1l es la regla de oro ambiental durante una salida a la monta\xF1a o al parque?",
    [
      "Respetar los senderos marcados y regresar con toda nuestra basura en la mochila",
      "Arrancar flores nativas para llevar de recuerdo",
      "Dejar envases escondidos debajo de las piedras"
    ],
    0,
    'Ventana para aprender: "No dejar huellas" protege la vegetaci\xF3n del piedemonte y evita da\xF1ar el h\xE1bitat de la fauna local.',
    "\xA1Verdadero monta\xF1ista responsable!",
    "\xBFQu\xE9 elementos b\xE1sicos lleva una mochila de caminata segura? (Agua, gorra, protector, bolsa para residuos)."
  ],
  [
    "oasis_esmeralda",
    "Higiene personal post ejercicio",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Cuidado Despu\xE9s de Jugar",
    "Despu\xE9s de una clase muy activa volvemos al sal\xF3n.",
    "\xBFQu\xE9 h\xE1bito saludable conviene practicar luego de realizar actividad f\xEDsica?",
    [
      "Lavarse bien las manos y la cara, tomar agua y cambiarse si la remera qued\xF3 muy h\xFAmeda",
      "Comer golosinas con las manos llenas de tierra",
      "No lavarse nunca las manos"
    ],
    0,
    "Ventana para aprender: La higiene de manos y la rehidrataci\xF3n cuidan nuestra salud integral.",
    "\xA1H\xE1bito saludable incorporado!",
    "Recuerden lavarse las manos al menos 20 segundos con agua y jab\xF3n."
  ],
  [
    "diques_flotantes",
    "Roles en juegos de equipo",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Atacantes, Defensores y Rotaci\xF3n",
    "En nuestro juego de equipo todos rotamos por distintas posiciones.",
    "\xBFPor qu\xE9 es importante rotar por todos los puestos (arquero, defensa, ataque) en 4\xB0 grado?",
    [
      "Para que todos aprendan habilidades variadas y valoren el esfuerzo de cada compa\xF1ero",
      "Para que nadie sepa las reglas",
      "Para ganar sin jugar"
    ],
    0,
    "Ventana para aprender: Probar todos los roles desarrolla empat\xEDa t\xE1ctica y mejora las capacidades motrices de todo el grupo.",
    "\xA1Excelente esp\xEDritu de equipo!",
    "Agradezcan al compa\xF1ero que cubri\xF3 su puesto en el \xFAltimo juego."
  ]
];
const G4_ING = [
  [
    "cordillera_cristal",
    "Weather and seasons",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Mountain Weather Report",
    "Leemos el pron\xF3stico de alta monta\xF1a en ingl\xE9s para planificar el abrigo.",
    'Si el cartel dice "Today is COLD and WINDY in the mountains", \xBFc\xF3mo est\xE1 el d\xEDa?',
    ["Fr\xEDo y ventoso", "Caluroso y lluvioso", "Nublado con tormenta el\xE9ctrica"],
    0,
    "Ventana para aprender: COLD = fr\xEDo y WINDY = ventoso (de wind, viento).",
    "Great weather reading!",
    'Digan juntos en ingl\xE9s c\xF3mo est\xE1 el clima hoy: "Today is sunny / cloudy / cold".',
    { kind: "english", items: ["\u2744\uFE0F COLD = Fr\xEDo", "\u{1F32C}\uFE0F WINDY = Ventoso", "\u2600\uFE0F SUNNY = Soleado"] }
  ],
  [
    "oasis_esmeralda",
    "Months and school schedule",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "School Days in English",
    "Armamos la cartelera biling\xFCe del curso con los d\xEDas de clase.",
    "\xBFQu\xE9 d\xEDa viene inmediatamente despu\xE9s de WEDNESDAY en la semana escolar?",
    ["THURSDAY", "MONDAY", "SUNDAY"],
    0,
    "Ventana para aprender: Monday, Tuesday, Wednesday, THURSDAY (jueves), Friday.",
    "Awesome! Thursday is right!",
    "Reciten juntos los 5 d\xEDas escolares en ingl\xE9s."
  ],
  [
    "diques_flotantes",
    "Food and healthy lunchbox",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Healthy Lunchbox",
    "Preparamos una vianda equilibrada nombrando alimentos en ingl\xE9s.",
    'Si elegimos "APPLES, CARROTS and WATER", \xBFqu\xE9 pusimos en la mochila?',
    ["Manzanas, zanahorias y agua", "Papas fritas, caramelos y gaseosa", "Pan, queso y leche"],
    0,
    "Ventana para aprender: Apple = manzana, Carrot = zanahoria, Water = agua.",
    "Yummy and healthy English!",
    "Nombren su fruta favorita en ingl\xE9s."
  ],
  [
    "desierto_secano",
    "Places in town and nature",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Around Our Province",
    "Ubicamos lugares de Mendoza en un mapa ilustrado biling\xFCe.",
    '\xBFC\xF3mo se dice "R\xCDO" y "MONTA\xD1A" en ingl\xE9s?',
    ["RIVER and MOUNTAIN", "DESERT and FOREST", "SCHOOL and PARK"],
    0,
    "Ventana para aprender: Mendoza has high MOUNTAINS (monta\xF1as) and clear RIVERS (r\xEDos).",
    "Wonderful vocabulary!",
    'Se\xF1alen "Mountain" y "River" en el paisaje 3D.'
  ],
  [
    "oasis_esmeralda",
    "There is / There are (existence)",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Counting Trees in the Park",
    "Contamos los \xE1rboles y canales de nuestra isla para completar el cartel.",
    '\xBFCu\xE1l frase est\xE1 correcta para decir "Hay veinte \xE1rboles en el oasis"?',
    ["There are twenty trees in the oasis", "There is twenty trees in the oasis", "There am twenty trees"],
    0,
    "Ventana para aprender: Usamos THERE IS para 1 cosa (singular) y THERE ARE para 2 o m\xE1s cosas (plural: twenty trees).",
    "Super grammar!",
    'Miren alrededor y digan: "There are two players!" si juegan de a 2.'
  ],
  [
    "diques_flotantes",
    "Can / Can not (abilities)",
    "Trabajo con otros",
    "Yo Amo Mendoza",
    "What Can Animals Do?",
    "Describimos las habilidades de los animales mendocinos.",
    'Completen sobre el c\xF3ndor andino: "A condor ___ fly very high in the Andes".',
    ["can", "swim", "is not"],
    0,
    'Ventana para aprender: "Can" expresa habilidad (puede): A condor CAN fly very high (puede volar muy alto).',
    "Yes! The condor can fly!",
    'Digan algo que ustedes pueden hacer en ingl\xE9s: "I can jump / read / run!".'
  ],
  [
    "cordillera_cristal",
    "Clothing for different weather",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Packing My Backpack",
    "Nos preparamos para una excursi\xF3n invernal a Puente del Inca.",
    'Si hace mucho fr\xEDo, \xBFqu\xE9 prenda de abrigo es "JACKET and SCARF"?',
    ["Campera y bufanda", "Malla y ojotas", "Gorra de sol y shorts"],
    0,
    "Ventana para aprender: JACKET = campera/chaqueta y SCARF = bufanda.",
    "Warm and ready!",
    '\xBFDe qu\xE9 color es tu "jacket" hoy? ("My jacket is blue/green...").'
  ],
  [
    "desierto_secano",
    "Prepositions of place (in, on, under)",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Where is the Pichiciego?",
    "El peque\xF1o armadillo mendocino juega a esconderse en la arena.",
    "Si el pichiciego est\xE1 DEBAJO de la arena tibia, \xBFqu\xE9 preposici\xF3n usamos en ingl\xE9s?",
    ["UNDER the sand", "ON the moon", "BEHIND the cloud"],
    0,
    "Ventana para aprender: IN = adentro, ON = sobre, UNDER = debajo de.",
    "Spot on! Under the sand!",
    "Pongan un l\xE1piz ON the notebook y luego UNDER the notebook."
  ],
  [
    "oasis_esmeralda",
    "Numbers 10 to 100 in tens",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Solar Sparks Count",
    "Contamos chispas m\xE1gicas de 10 en 10 en ingl\xE9s.",
    "Si tenemos THIRTY sparks y sumamos TWENTY sparks, \xBFcu\xE1nto da en ingl\xE9s?",
    ["FIFTY (50)", "FORTY (40)", "SIXTY (60)"],
    0,
    "Ventana para aprender: Thirty (30) + Twenty (20) = FIFTY (50).",
    "Fifty sparks! Well done!",
    "Cuenten de diez en diez hasta 50: ten, twenty, thirty, forty, fifty!"
  ],
  [
    "diques_flotantes",
    "Polite classroom requests",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Kind Words in Class",
    "Practicamos pedir ayuda con amabilidad en ingl\xE9s.",
    "\xBFQu\xE9 frase amable usamos para pedir un l\xE1piz prestado en ingl\xE9s?",
    ["Can I borrow a pencil, please?", "Give me that now!", "Close the window!"],
    0,
    'Ventana para aprender: "Can I borrow..., please?" y "Thank you!" construyen respeto tambi\xE9n en ingl\xE9s.',
    "So polite and kind!",
    'Practiquen pedir algo con "please" y responder "You are welcome!".'
  ]
];
const G5_MAT = [
  [
    "oasis_esmeralda",
    "Per\xEDmetro y \xC1rea con decimales",
    "Resoluci\xF3n de Problemas",
    "Alimentaci\xF3n Saludable",
    "Huerta Escolar Rectangular",
    "Dise\xF1amos una huerta agroecol\xF3gica en el predio escolar para cultivar hortalizas de estaci\xF3n.",
    "La huerta mide 6 metros de largo y 4,5 metros de ancho. \xBFCu\xE1l es su \xE1rea total en m\xB2?",
    ["21 m\xB2", "27 m\xB2", "10,5 m\xB2"],
    1,
    "Ventana para aprender: \xC1rea = base \xD7 altura. Calcul\xE1 6 \xD7 4 = 24 y 6 \xD7 0,5 = 3. Luego sum\xE1 24 + 3 = 27 m\xB2.",
    "\xA1C\xE1lculo exacto! 27 m\xB2 listos para plantar.",
    "Calculen cu\xE1ntos metros de cerco (per\xEDmetro) rodean esa huerta.",
    { kind: "blocks", items: ["6 m \xD7 4 m = 24", "+", "6 m \xD7 0,5 m = 3"], caption: "Descompon\xE9 el n\xFAmero decimal para multiplicar f\xE1cil" }
  ],
  [
    "diques_flotantes",
    "Proporcionalidad directa",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Agua en Bidones Reutilizables",
    "Preparamos agua segura para una jornada deportiva escolar.",
    "Si 3 bidones iguales contienen 15 litros en total, \xBFcu\xE1ntos litros contienen 7 bidones iguales?",
    ["30 litros", "35 litros", "45 litros"],
    1,
    "Ventana para aprender: Hall\xE1 el valor unitario primero: 15 \xF7 3 = 5 litros por bid\xF3n. Luego 7 \xD7 5 = 35 litros.",
    "\xA1Proporcionalidad directa resuelta!",
    "Verifiquen cu\xE1ntos litros tendr\xEDan con 10 bidones."
  ],
  [
    "cordillera_cristal",
    "Suma y resta de n\xFAmeros decimales",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Alturas en Sendero de Monta\xF1a",
    "Un sendero tiene dos tramos medidos en kil\xF3metros: el primero mide 2,75 km y el segundo 1,5 km.",
    "\xBFCu\xE1l es la distancia total recorrida al completar ambos tramos?",
    ["3,80 km", "4,25 km", "4,75 km"],
    1,
    "Ventana para aprender: Aline\xE1 las comas decimales: 2,75 + 1,50 = 4,25 km.",
    "\xA1Excelente suma con decimales!",
    "Calculen cu\xE1nto falta para llegar a 5,00 km."
  ],
  [
    "desierto_secano",
    "Fracciones y equivalencias decimales",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "Carga de la Bater\xEDa Solar",
    "El medidor del panel solar indica que ya carg\xF3 0,75 de su capacidad total.",
    "\xBFQu\xE9 fracci\xF3n equivale al n\xFAmero decimal 0,75?",
    ["1/4", "1/2", "3/4"],
    2,
    "Ventana para aprender: 0,25 = 1/4; 0,50 = 1/2; 0,75 = 75/100 = 3/4.",
    "\xA1Relaci\xF3n fracci\xF3n-decimal perfecta!",
    "\xBFCu\xE1nto falta en decimal para completar 1 entero?"
  ],
  [
    "oasis_esmeralda",
    "M\xEDnimo com\xFAn m\xFAltiplo intuitivo",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Coincidencia de Riegos",
    "Dos v\xE1lvulas autom\xE1ticas riegan sectores distintos: una se abre cada 4 d\xEDas y la otra cada 6 d\xEDas.",
    "Si hoy se abrieron juntas, \xBFdentro de cu\xE1ntos d\xEDas volver\xE1n a coincidir por primera vez?",
    ["Dentro de 10 d\xEDas", "Dentro de 12 d\xEDas", "Dentro de 24 d\xEDas"],
    1,
    "Ventana para aprender: M\xFAltiplos de 4: 4, 8, 12... M\xFAltiplos de 6: 6, 12... \xA1El menor m\xFAltiplo com\xFAn es 12 d\xEDas!",
    "\xA1Problema de m\xFAltiplos resuelto con l\xF3gica!",
    "Comparen las tablas del 4 y del 6 hasta encontrar el primer n\xFAmero repetido."
  ],
  [
    "diques_flotantes",
    "Tri\xE1ngulos seg\xFAn lados y \xE1ngulos",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Puentes Colgantes Triangulares",
    "Las estructuras met\xE1licas de los puentes usan tri\xE1ngulos porque no se deforman.",
    "\xBFC\xF3mo se llama el tri\xE1ngulo que tiene sus 3 lados de igual longitud?",
    ["Tri\xE1ngulo equil\xE1tero", "Tri\xE1ngulo escaleno", "Tri\xE1ngulo obtus\xE1ngulo"],
    0,
    "Ventana para aprender: Equil\xE1tero = 3 lados iguales; Is\xF3sceles = 2 lados iguales; Escaleno = 3 lados distintos.",
    "\xA1Clasificaci\xF3n geom\xE9trica impecable!",
    "Calculen el per\xEDmetro de un tri\xE1ngulo equil\xE1tero de 9 cm de lado."
  ],
  [
    "desierto_secano",
    "Unidades de capacidad: litros y mililitros",
    "Resoluci\xF3n de Problemas",
    "Alimentaci\xF3n Saludable",
    "Botellas de Jugo Natural",
    "Exprimimos naranjas y llenamos botellas chicas de 250 mililitros (ml).",
    "\xBFCu\xE1ntas botellas de 250 ml se necesitan para completar exactamente 2 litros (2.000 ml)?",
    ["4 botellas", "6 botellas", "8 botellas"],
    2,
    "Ventana para aprender: En 1 litro (1.000 ml) entran 4 botellas de 250 ml. En 2 litros (2.000 ml) entran el doble: 8 botellas.",
    "\xA1Equivalencia de capacidad perfecta!",
    "Comprueben multiplicando 8 \xD7 250."
  ],
  [
    "cordillera_cristal",
    "Divisi\xF3n por dos cifras",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Excursi\xF3n Escolar a Cacheuta",
    "Viajan 144 estudiantes de 5\xB0 grado repartidos en micros con capacidad para 24 pasajeros cada uno.",
    "\xBFCu\xE1ntos micros completos se necesitan para que viajen todos?",
    ["5 micros", "6 micros", "7 micros"],
    1,
    "Ventana para aprender: Prob\xE1 multiplicar 24 \xD7 6: 20\xD76 = 120 y 4\xD76 = 24; 120 + 24 = 144 exactos.",
    "\xA1Divisi\xF3n exacta sin calculadora!",
    "Verifiquen qu\xE9 pasa si se suman 10 docentes m\xE1s."
  ],
  [
    "oasis_esmeralda",
    "Suma de \xE1ngulos interiores del tri\xE1ngulo",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "El Teorema del Velero",
    "Medimos los \xE1ngulos de la vela triangular de un botecito de juguete.",
    "Si dos \xE1ngulos de un tri\xE1ngulo miden 60\xB0 y 70\xB0, \xBFcu\xE1nto mide el tercer \xE1ngulo (sabiendo que suman 180\xB0)?",
    ["50\xB0", "60\xB0", "130\xB0"],
    0,
    "Ventana para aprender: La suma de los 3 \xE1ngulos interiores de cualquier tri\xE1ngulo siempre es 180\xB0. 60 + 70 = 130; 180 - 130 = 50\xB0.",
    "\xA1Excelente deducci\xF3n geom\xE9trica!",
    "Prueben otra combinaci\xF3n de tres \xE1ngulos que sumen 180\xB0."
  ],
  [
    "diques_flotantes",
    "C\xE1lculo mental con decimales y dinero",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Presupuesto para la Feria de Ciencias",
    "Compramos 4 cartulinas recicladas a $350,50 cada una para la maqueta del ciclo del agua.",
    "\xBFCu\xE1l es el gasto total por las 4 cartulinas?",
    ["$1.400", "$1.402", "$1.202"],
    1,
    "Ventana para aprender: 4 \xD7 $350 = $1.400, m\xE1s 4 \xD7 $0,50 = $2. Total: $1.402.",
    "\xA1Gran manejo del c\xE1lculo decimal!",
    "Calculen cu\xE1nto vuelto reciben si pagan con $2.000."
  ]
];
const G5_LEN = [
  [
    "oasis_esmeralda",
    "Texto expositivo e ideas principales",
    "Comunicaci\xF3n",
    "Cultura del Agua",
    "Art\xEDculo sobre Glaciares Andinos",
    "Leemos un art\xEDculo de enciclopedia escolar sobre el rol de los glaciares como reservas de agua dulce.",
    "\xBFCu\xE1l es el prop\xF3sito principal de un texto expositivo?",
    [
      "Informar y explicar un tema con datos objetivos y vocabulario claro",
      "Contar chistes inventados para hacer re\xEDr",
      "Dar \xF3rdenes secretas con rimas"
    ],
    0,
    "Ventana para aprender: Los textos expositivos (manuales, enciclopedias, divulgaci\xF3n) explican fen\xF3menos usando definiciones y ejemplos.",
    "\xA1Excelente diferenciaci\xF3n textual!",
    "Mencionen qu\xE9 recurso visual suele acompa\xF1ar un texto expositivo (infograf\xEDas, fotos, gr\xE1ficos)."
  ],
  [
    "diques_flotantes",
    "Conectores temporales y causales",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "Conectores en la Potabilizaci\xF3n",
    'Unimos las frases: "El agua llega turbia del r\xEDo. _______ pasa por piletas decantadoras para limpiarse".',
    '\xBFQu\xE9 conector expresa consecuencia l\xF3gica ("debido a esto") para unir ambas oraciones?',
    ["Por lo tanto,", "Aunque nadie quiso,", "Sin embargo nunca,"],
    0,
    'Ventana para aprender: Conectores como "por lo tanto", "por eso" o "en consecuencia" enlazan una causa con su resultado.',
    "\xA1Cohesi\xF3n textual precisa!",
    'Unan dos ideas usando el conector "porque".'
  ],
  [
    "desierto_secano",
    "Mito vs. Leyenda",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Relatos Antiguos de Origen",
    "Comparamos relatos sobre la creaci\xF3n del mundo con historias ligadas a un lugar mendocino.",
    "\xBFEn qu\xE9 se diferencia generalmente un MITO de una leyenda?",
    [
      "El mito protagonizado por dioses o seres sobrenaturales explica el origen del cosmos o fuerzas universales",
      "El mito siempre ocurre en una escuela moderna con celulares",
      "El mito es una receta de cocina con medidas exactas"
    ],
    0,
    "Ventana para aprender: Los mitos explican or\xEDgenes universales con dioses/h\xE9roes sagrados; las leyendas se vinculan a un paisaje o elemento local.",
    "\xA1Distinci\xF3n literaria lograda!",
    "\xBFQu\xE9 mito famoso griego o americano conocen?"
  ],
  [
    "cordillera_cristal",
    "Sujeto y Predicado en la oraci\xF3n",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "El Guardaparque Observa el Glaciar",
    'Analizamos sint\xE1cticamente: "Los j\xF3venes guardianes cuidan los senderos andinos".',
    "\xBFCu\xE1l es el SUJETO (de qui\xE9n se habla y quien realiza la acci\xF3n) en esa oraci\xF3n?",
    ["Los j\xF3venes guardianes", "cuidan los senderos andinos", "senderos andinos"],
    0,
    'Ventana para aprender: Preguntamos al verbo "\xBFQui\xE9nes cuidan?". La respuesta "Los j\xF3venes guardianes" es el sujeto expreso.',
    "\xA1An\xE1lisis sint\xE1ctico correcto!",
    'Prueben cambiar el sujeto a singular: "El joven guardi\xE1n..." \xBFc\xF3mo cambia el verbo?'
  ],
  [
    "oasis_esmeralda",
    "Poes\xEDa: met\xE1fora y comparaci\xF3n",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Versos para el R\xEDo Mendoza",
    'Leemos un poema: "El r\xEDo corre como una cinta plateada entre los \xE1lamos".',
    'Al usar la palabra "COMO" para relacionar el r\xEDo con una cinta plateada, \xBFqu\xE9 recurso po\xE9tico utiliz\xF3 el autor?',
    ["Comparaci\xF3n (s\xEDmil)", "Definici\xF3n matem\xE1tica", "Onomatopeya"],
    0,
    'Ventana para aprender: La comparaci\xF3n une dos elementos usando "como" o "cual"; la met\xE1fora identifica directamente sin usar "como".',
    "\xA1Sensibilidad po\xE9tica despierta!",
    "Inventen una comparaci\xF3n bonita sobre la nieve o el sol."
  ],
  [
    "diques_flotantes",
    "Uso de C, S y Z en plurales",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "De Pez a Peces en el Embalse",
    "Escribimos en plural palabras terminadas en Z: pez, ra\xEDz, luz, capaz.",
    '\xBFC\xF3mo se escriben correctamente los plurales de "pez" y "ra\xEDz"?',
    ["Peces y ra\xEDces (con C)", "Pezes y ra\xEDzes (con Z)", "Peses y ra\xEDses (con S)"],
    0,
    "Ventana para aprender: Todas las palabras terminadas en Z en singular cambian la Z por C al pasar al plural (-ces).",
    "\xA1Regla ortogr\xE1fica dominada!",
    'Prueben pasar al plural la palabra "cruz" y "l\xE1piz".'
  ],
  [
    "desierto_secano",
    "Uso de coma enumerativa y aclaratoria",
    "Comunicaci\xF3n",
    "Alimentaci\xF3n Saludable",
    "Lista de Productos Regionales",
    "Redactamos un p\xE1rrafo sobre los cultivos de nuestra provincia.",
    '\xBFD\xF3nde deben ir las comas en: "En Mendoza cultivamos uvas aceitunas duraznos y tomates"?',
    [
      "En Mendoza cultivamos uvas, aceitunas, duraznos y tomates.",
      "En, Mendoza cultivamos uvas aceitunas duraznos, y tomates.",
      "No lleva ninguna coma."
    ],
    0,
    'Ventana para aprender: Usamos coma para separar los elementos de una enumeraci\xF3n, salvo antes de la "y" final.',
    "\xA1Puntuaci\xF3n impecable!",
    "Escriban mentalmente 4 cosas que hay en su mochila separadas por comas."
  ],
  [
    "cordillera_cristal",
    "Resumen y subrayado de ideas clave",
    "Aprender a Aprender",
    "Convivencia y Cuidado",
    "Estudiar con T\xE9cnicas Claras",
    "Tenemos un texto de 3 p\xE1ginas sobre prevenci\xF3n ambiental.",
    "\xBFQu\xE9 criterio conviene seguir al hacer un RESUMEN fiel de un texto de estudio?",
    [
      "Seleccionar las ideas principales de cada p\xE1rrafo y redactarlas brevemente sin inventar opiniones ajenas",
      "Copiar solo las palabras sueltas que empiezan con M",
      "Cambiar el final por una aventura ficticia"
    ],
    0,
    "Ventana para aprender: Resumir es condensar las ideas centrales manteniendo fidelidad al texto original.",
    "\xA1T\xE9cnica de estudio superada!",
    "Compartan un consejo que usan ustedes para estudiar en casa."
  ],
  [
    "oasis_esmeralda",
    "Tiempos verbales en la narraci\xF3n",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Pret\xE9rito Perfecto e Imperfecto",
    'En un cuento leemos: "Mientras el viento soplaba fuerte, Sof\xEDa cerr\xF3 la compuerta".',
    "\xBFQu\xE9 acci\xF3n marca un hecho puntual ya terminado en la historia?",
    ['"cerr\xF3" (pret\xE9rito perfecto simple)', '"soplaba" (acci\xF3n continua de fondo)', '"cuidar\xE1" (futuro)'],
    0,
    'Ventana para aprender: "Soplaba" describe el escenario continuo (imperfecto) y "cerr\xF3" marca la acci\xF3n puntual que hace avanzar el relato.',
    "\xA1Control narrativo de los tiempos verbales!",
    "Contin\xFAen la historia con otro verbo en pasado puntual."
  ],
  [
    "diques_flotantes",
    "B\xFAsqueda segura de informaci\xF3n digital",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Investigar en Internet con Criterio",
    "Buscamos informaci\xF3n en la Chromebook para nuestra presentaci\xF3n sobre el r\xEDo Atuel.",
    "\xBFCu\xE1l es una buena pr\xE1ctica de lectura digital antes de copiar un dato de una p\xE1gina web?",
    [
      "Verificar qui\xE9n publica el sitio (instituci\xF3n educativa, cient\xEDfica o gubernamental) y contrastar con otra fuente",
      "Copiar el primer comentario an\xF3nimo sin leerlo completo",
      "Elegir la p\xE1gina que tenga m\xE1s anuncios parpadeantes"
    ],
    0,
    "Ventana para aprender: En la web cualquiera puede escribir; verificar autor\xEDa, fecha y fuentes confiables es clave para aprender bien.",
    "\xA1Investigador digital responsable!",
    "Mencionen un sitio oficial o enciclopedia confiable donde buscar tareas."
  ]
];
const G5_SOC = [
  [
    "desierto_secano",
    "Ciudadan\xEDa ecol\xF3gica y prevenci\xF3n",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Guardianes contra Incendios y Zonda",
    "En d\xEDas de viento Zonda en Mendoza, el aire seco y c\xE1lido eleva el riesgo de incendios de pastizales.",
    "\xBFQu\xE9 conducta ciudadana responsable previene emergencias ambientales en d\xEDas de viento Zonda?",
    [
      "Evitar cualquier quema de hojas o basura y asegurar objetos sueltos",
      "Encender fogatas cerca de pastizales secos",
      "Arrojar botellas de vidrio al sol sobre el pasto"
    ],
    0,
    "Ventana para aprender: Con viento c\xE1lido y seco una m\xEDnima brasa se propaga velozmente; en Mendoza est\xE1 prohibido quemar acequias o hojas.",
    "\xA1Prevenci\xF3n y ciudadan\xEDa ecol\xF3gica activa!",
    "Repasen las recomendaciones escolares ante alerta amarilla/naranja por viento Zonda."
  ],
  [
    "oasis_esmeralda",
    "Sistema de gobierno y Constituci\xF3n Nacional",
    "Pensamiento Cr\xEDtico",
    "Convivencia y Cuidado",
    "Tres Poderes Democr\xE1ticos",
    "Nuestra Constituci\xF3n organiza el gobierno republicano dividiendo sus funciones para evitar abusos.",
    "\xBFQu\xE9 tres poderes integran el gobierno tanto en la Naci\xF3n como en la provincia de Mendoza?",
    [
      "Poder Ejecutivo, Poder Legislativo y Poder Judicial",
      "Poder Escolar, Poder Solar y Poder Vial",
      "Poder Antiguo, Poder Moderno y Poder Futuro"
    ],
    0,
    "Ventana para aprender: El Ejecutivo administra y gobierna; el Legislativo sanciona leyes; el Judicial imparte justicia.",
    "\xA1Educaci\xF3n c\xEDvica s\xF3lida!",
    "\xBFQui\xE9n ejerce el Poder Ejecutivo en una provincia? (El Gobernador o Gobernadora)."
  ],
  [
    "diques_flotantes",
    "Cuencas hidrogr\xE1ficas de Mendoza",
    "Aprender a Aprender",
    "Cultura del Agua",
    "Los R\xEDos que Dan Vida a Mendoza",
    "Los deshielos andinos alimentan cinco r\xEDos principales que sostienen nuestros oasis.",
    "\xBFCu\xE1l es la instituci\xF3n hist\xF3rica mendocina encargada de administrar, distribuir y cuidar los r\xEDos y canales de riego?",
    [
      "Departamento General de Irrigaci\xF3n (junto a las Inspecciones de Cauce)",
      "El Ministerio de Navegaci\xF3n Espacial",
      "La Liga Nacional de F\xFAtbol"
    ],
    0,
    "Ventana para aprender: Desde la Ley de Aguas de 1884, Irrigaci\xF3n y los regantes organizan la distribuci\xF3n justa de un recurso escaso.",
    "\xA1Conocimiento institucional mendocino!",
    "Nombren al menos dos r\xEDos de Mendoza (ej. Mendoza, Tunuy\xE1n, Diamante, Atuel, Malarg\xFCe)."
  ],
  [
    "cordillera_cristal",
    "Soberan\xEDa, Independencia y Congreso de Tucum\xE1n",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "El Impulso Cuyano a la Independencia",
    "En 1816 los diputados de Cuyo llevaron un mensaje firme al Congreso de Tucum\xE1n.",
    "\xBFQu\xE9 defendieron representantes cuyanos como Tom\xE1s Godoy Cruz antes y durante el 9 de Julio de 1816?",
    [
      "Declarar r\xE1pidamente la Independencia de las Provincias Unidas para respaldar el Cruce de los Andes",
      "Volver a depender de un rey europeo",
      "Cerrar todas las escuelas del pa\xEDs"
    ],
    0,
    "Ventana para aprender: San Mart\xEDn insist\xEDa desde Mendoza en declarar la independencia para emprender la campa\xF1a libertadora como naci\xF3n libre.",
    "\xA1Historia nacional con mirada cuyana!",
    "Conversen sobre qu\xE9 fecha patria celebramos el 9 de Julio."
  ],
  [
    "oasis_esmeralda",
    "Regiones geogr\xE1ficas de Argentina",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Regi\xF3n de Cuyo en el Pa\xEDs",
    "Observamos un mapa completo de la Rep\xFAblica Argentina y sus regiones.",
    "\xBFQu\xE9 provincias integran tradicionalmente la regi\xF3n de Cuyo junto con Mendoza?",
    ["San Juan y San Luis", "Misiones y Corrientes", "Tierra del Fuego y Santa Cruz"],
    0,
    "Ventana para aprender: Mendoza, San Juan y San Luis forman el coraz\xF3n cuyano al pie de la Cordillera de los Andes.",
    "\xA1Ubicaci\xF3n regional excelente!",
    "\xBFConocen alg\xFAn plato t\xEDpico o fiesta compartida en Cuyo?"
  ],
  [
    "desierto_secano",
    "Econom\xEDa social y ferias locales",
    "Trabajo con otros",
    "Alimentaci\xF3n Saludable",
    "Consumir Productos Locales",
    "En la feria del barrio, familias productoras venden miel, nueces, hortalizas y dulces caseros.",
    "\xBFQu\xE9 beneficio tiene elegir productos frescos de productores locales de Mendoza?",
    [
      "Apoya el trabajo de familias cercanas, reduce transporte contaminante y ofrece alimentos m\xE1s frescos",
      "Hace que los camiones viajen 10.000 km innecesariamente",
      "Elimina las huertas escolares"
    ],
    0,
    "Ventana para aprender: Comprar en circuitos cortos fortalece la econom\xEDa regional y reduce la huella de carbono del transporte.",
    "\xA1Consumo responsable y solidario!",
    "\xBFQu\xE9 alimentos se producen cerca de tu departamento?"
  ],
  [
    "diques_flotantes",
    "Derechos y responsabilidades en la escuela",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Participaci\xF3n Estudiantil",
    "En 5\xB0 grado elegimos delegados o armamos un proyecto solidario para mejorar el patio.",
    "\xBFPor qu\xE9 votar propuestas y escuchar opiniones distintas mejora la vida escolar?",
    [
      "Porque ense\xF1a a participar democr\xE1ticamente y a asumir compromisos colectivos",
      "Porque evita tener recreos",
      "Porque obliga a todos a pensar exactamente igual sin hablar"
    ],
    0,
    "Ventana para aprender: Participar con respeto y cumplir lo votado fortalece la ciudadan\xEDa desde la escuela primaria.",
    "\xA1Ciudadan\xEDa activa en el aula!",
    "Propongan una idea r\xE1pida que mejorar\xEDa su patio escolar."
  ],
  [
    "cordillera_cristal",
    "Patrimonio cultural y natural de Mendoza",
    "Compromiso y Responsabilidad",
    "Yo Amo Mendoza",
    "Cuidar el Aconcagua y los Monumentos",
    "Visitamos el Parque Provincial Aconcagua y monumentos hist\xF3ricos como el Cerro de la Gloria.",
    '\xBFQu\xE9 significa que un lugar sea "Patrimonio Natural o Cultural"?',
    [
      "Que tiene un valor hist\xF3rico, art\xEDstico o ecol\xF3gico \xFAnico que debemos proteger entre todos",
      "Que pertenece a una sola persona que puede destruirlo",
      "Que solo existe en dibujos animados"
    ],
    0,
    "Ventana para aprender: El patrimonio nos conecta con nuestra identidad y naturaleza; cuidarlo es responsabilidad compartida.",
    "\xA1Defensor del patrimonio mendocino!",
    "Nombren un lugar hist\xF3rico o parque natural de Mendoza que quieran visitar."
  ],
  [
    "oasis_esmeralda",
    "Poblaci\xF3n urbana y rural: migraciones e intercambios",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Del Campo a la Ciudad y Viceversa",
    "Familias de distintas provincias y pa\xEDses eligieron Mendoza para vivir y trabajar.",
    "\xBFC\xF3mo enriquecen las migraciones e intercambios culturales a nuestra comunidad?",
    [
      "Aportando diversidad de saberes, comidas, m\xFAsicas, palabras y trabajo compartido",
      "Haciendo desaparecer las bibliotecas",
      "Prohibiendo nuevas amistades"
    ],
    0,
    "Ventana para aprender: Mendoza se construy\xF3 con aportes de pueblos originarios, criollos e inmigrantes de muchos lugares.",
    "\xA1Mirada inclusiva y respetuosa!",
    "Compartan una palabra o comida de otra regi\xF3n o pa\xEDs que disfruten."
  ],
  [
    "desierto_secano",
    "Seguridad vial: prioridad peatonal y puntos ciegos",
    "Compromiso y Responsabilidad",
    "Educaci\xF3n Vial",
    "Cuidado Cerca de Colectivos y Camiones",
    "Al salir de la escuela esperamos el transporte en la vereda.",
    "\xBFPor qu\xE9 nunca debemos cruzar por delante o pegados detr\xE1s de un colectivo estacionado?",
    [
      "Porque el conductor tiene puntos ciegos y los autos que pasan no nos ven a tiempo",
      "Porque el colectivo tiene imanes gigantes",
      "Porque la vereda desaparece"
    ],
    0,
    "Ventana para aprender: Esperar en la vereda hasta que el colectivo avance o cruzar por la esquina visible salva vidas.",
    "\xA1Atenci\xF3n vial de primera!",
    "Recuerden mirar siempre a ambos lados incluso en calles de un solo sentido."
  ]
];
const G5_NAT = [
  [
    "diques_flotantes",
    "Flotaci\xF3n: peso y empuje",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "\xBFPor qu\xE9 Flota el Bote Alqu\xEDmico?",
    "En el embalse analizamos las fuerzas invisibles que sostienen a flote nuestra embarcaci\xF3n.",
    "Para que un bote flote en equilibrio sobre el agua del dique, \xBFc\xF3mo debe ser la fuerza de EMPUJE del agua comparada con el PESO?",
    [
      "El empuje hacia arriba debe compensar al peso hacia abajo",
      "El peso debe ser diez veces mayor que el empuje",
      "En el agua no existe ninguna fuerza hacia arriba"
    ],
    0,
    "Ventana para aprender: Todo cuerpo sumergido recibe un empuje hacia arriba (Principio de Arqu\xEDmedes); si el peso supera al empuje m\xE1ximo, se hunde.",
    "\xA1F\xEDsica de fluidos comprendida!",
    "\xBFPor qu\xE9 flota un barco de acero hueco si un tornillo macizo de acero se hunde? (Por el aire adentro y el volumen de agua desplazado)."
  ],
  [
    "cordillera_cristal",
    "Ciclo hidrol\xF3gico completo",
    "Aprender a Aprender",
    "Cultura del Agua",
    "Viaje Eterno de la Gota de Agua",
    "Seguimos el camino del agua desde el oc\xE9ano hasta las cumbres nevadas.",
    "\xBFQu\xE9 cambio de estado ocurre cuando el sol calienta el agua l\xEDquida y sube a la atm\xF3sfera como vapor invisible?",
    ["Evaporaci\xF3n", "Solidificaci\xF3n", "Fusi\xF3n"],
    0,
    "Ventana para aprender: L\xEDquido a gas por calor = Evaporaci\xF3n; gas a l\xEDquido en nubes = Condensaci\xF3n; ca\xEDda = Precipitaci\xF3n.",
    "\xA1Domin\xE1s el ciclo hidrol\xF3gico!",
    "Nombren d\xF3nde ven agua en estado s\xF3lido en Mendoza (nieve y glaciares)."
  ],
  [
    "oasis_esmeralda",
    "Potabilizaci\xF3n del agua",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "De R\xEDo Turbio a Agua Segura",
    "El agua que baja del r\xEDo trae arena y arcilla; antes de beberla pasa por la planta potabilizadora.",
    "\xBFCu\xE1l es la secuencia l\xF3gica de etapas principales para potabilizar el agua del r\xEDo?",
    [
      "Captaci\xF3n -> Decantaci\xF3n (asentar barro) -> Filtraci\xF3n (arena/carb\xF3n) -> Cloraci\xF3n/desinfecci\xF3n",
      "Embotellado directo con barro -> Congelamiento",
      "Mezcla con aceite -> Pintura azul"
    ],
    0,
    "Ventana para aprender: Primero se sedimentan part\xEDculas pesadas, luego se filtran part\xEDculas finas y finalmente se desinfectan microorganismos.",
    "\xA1Valor\xE1s todo el trabajo detr\xE1s de cada gota potable!",
    "Calculen por qu\xE9 no debemos regar la vereda con agua potabilizada."
  ],
  [
    "desierto_secano",
    "Mezclas homog\xE9neas y heterog\xE9neas",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Separando Mezclas de la Cocina",
    "Preparamos t\xE9 con az\xFAcar por un lado y agua con arena por otro.",
    "\xBFC\xF3mo clasificamos una mezcla de agua y arena donde se distinguen claramente las dos fases?",
    ["Mezcla heterog\xE9nea", "Mezcla homog\xE9nea (soluci\xF3n)", "Sustancia pura gaseosa"],
    0,
    "Ventana para aprender: En las mezclas heterog\xE9neas se ven distintos componentes; en una soluci\xF3n (agua + sal disuelta) se ve una sola fase uniforme.",
    "\xA1Qu\xEDmica cotidiana clara!",
    "\xBFQu\xE9 m\xE9todo usar\xEDan para separar agua de arena? (Filtraci\xF3n o decantaci\xF3n)."
  ],
  [
    "oasis_esmeralda",
    "Nutrici\xF3n humana: sistemas integrados",
    "Pensamiento Cr\xEDtico",
    "Alimentaci\xF3n Saludable",
    "Trabajo en Equipo del Cuerpo",
    "Al almorzar y respirar, nuestros sistemas internos colaboran para darnos energ\xEDa.",
    "\xBFQu\xE9 sistemas transportan respectivamente los nutrientes digeridos y el ox\xEDgeno hacia todo el cuerpo?",
    [
      "Digestivo (incorpora nutrientes), Respiratorio (ox\xEDgeno) y Circulatorio (los transporta por la sangre)",
      "Solo el sistema \xF3seo sin sangre",
      "\xDAnicamente el sistema muscular"
    ],
    0,
    "Ventana para aprender: La nutrici\xF3n integra digesti\xF3n, respiraci\xF3n, circulaci\xF3n y excreci\xF3n para obtener energ\xEDa y eliminar desechos.",
    "\xA1Biolog\xEDa integrada excelente!",
    "Mencionen qu\xE9 alimento aporta fibra y vitaminas a nuestra nutrici\xF3n diaria."
  ],
  [
    "diques_flotantes",
    "Ambientes acu\xE1ticos y humedales de Mendoza",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Lagunas de Llancanelo y Guanacache",
    "En Mendoza existen humedales valiosos donde descansan flamencos australes y aves migratorias.",
    "\xBFPor qu\xE9 es fundamental conservar los humedales como la Laguna de Llancanelo?",
    [
      "Porque regulan el agua, filtran nutrientes y sostienen una enorme biodiversidad nativa",
      "Porque sirven para estacionar camiones pesados",
      "Porque no habita ning\xFAn ser vivo all\xED"
    ],
    0,
    "Ventana para aprender: Los humedales son esponjas naturales clave contra sequ\xEDas e inundaciones y hogar de especies \xFAnicas.",
    "\xA1Conciencia ecol\xF3gica cuyana!",
    "\xBFQu\xE9 ave rosada habita en Llancanelo? (El flamenco austral)."
  ],
  [
    "cordillera_cristal",
    "Propiedades del aire y presi\xF3n atmosf\xE9rica",
    "Pensamiento Cr\xEDtico",
    "Energ\xEDas Renovables",
    "\xBFEl Aire Pesa?",
    "Comparamos una pelota desinflada con la misma pelota bien inflada en una balanza sensible.",
    "\xBFQu\xE9 demostramos al comprobar que la pelota inflada tiene mayor masa?",
    [
      "Que el aire es materia, ocupa un lugar en el espacio y tiene peso",
      "Que el aire no existe en la Tierra",
      "Que el caucho se multiplica por magia"
    ],
    0,
    "Ventana para aprender: Aunque sea invisible, el aire est\xE1 formado por gases reales (nitr\xF3geno, ox\xEDgeno, etc.) que ocupan volumen y tienen masa.",
    "\xA1Experimento mental cient\xEDfico logrado!",
    "Piensen c\xF3mo el viento en movimiento puede empujar las aspas de un molino e\xF3lico."
  ],
  [
    "desierto_secano",
    "Luz y sonido: propagaci\xF3n y reflexi\xF3n",
    "Aprender a Aprender",
    "Educaci\xF3n Vial",
    "Chalecos Reflectivos en la Ruta",
    "Al anochecer, un ciclista lleva bandas reflectivas en su mochila y bicicleta.",
    "\xBFPor qu\xE9 brillan intensamente las cintas reflectivas cuando les da la luz de un faro?",
    [
      "Porque reflejan y devuelven la luz hacia la fuente, haciendo visible al ciclista a distancia",
      "Porque generan electricidad nuclear",
      "Porque absorben toda la luz para volverse invisibles"
    ],
    0,
    "Ventana para aprender: La reflexi\xF3n de la luz permite ver objetos no luminosos; usar ropa clara o reflectiva de noche previene accidentes.",
    "\xA1\xD3ptica aplicada a la vida!",
    "\xBFQu\xE9 pasa con el eco en la monta\xF1a? Es reflexi\xF3n del sonido en las paredes de roca."
  ],
  [
    "oasis_esmeralda",
    "Energ\xEDa solar y temperatura",
    "Resoluci\xF3n de Problemas",
    "Energ\xEDas Renovables",
    "Horno Solar Escolar",
    "Construimos una caja forrada con papel aluminio y vidrio transparente para calentar agua al sol.",
    "\xBFQu\xE9 funci\xF3n cumple la tapa de vidrio o film transparente en una cocina solar?",
    [
      "Deja entrar la luz solar y atrapa el calor adentro (efecto invernadero controlado)",
      "Bloquea por completo la luz del sol",
      "Congela el agua a 0\xB0C"
    ],
    0,
    "Ventana para aprender: La radiaci\xF3n solar entra, calienta el fondo oscuro y el vidrio retiene el calor adentro sin gastar le\xF1a ni gas.",
    "\xA1Ingenier\xEDa limpia y sustentable!",
    "\xBFPor qu\xE9 conviene pintar de negro el recipiente interior del horno solar? (Porque absorbe mejor la luz y se calienta m\xE1s)."
  ],
  [
    "diques_flotantes",
    "Separaci\xF3n de mezclas: imantaci\xF3n y destilaci\xF3n/evaporaci\xF3n",
    "Resoluci\xF3n de Problemas",
    "Cultura del Agua",
    "Recuperar Sal del Agua Salada",
    "Tenemos un frasco con agua y sal completamente disuelta (soluci\xF3n homog\xE9nea).",
    "\xBFC\xF3mo podemos recuperar la sal s\xF3lida separ\xE1ndola del agua?",
    [
      "Evaporando el agua con calor suave o sol hasta que queden los cristales de sal",
      "Col\xE1ndola con un colador grande de fideos",
      "Usando un im\xE1n com\xFAn"
    ],
    0,
    "Ventana para aprender: En una soluci\xF3n disuelta, el filtro com\xFAn deja pasar la sal; evaporar el agua l\xEDquida permite cristalizar la sal.",
    "\xA1M\xE9todo de separaci\xF3n dominado!",
    "As\xED se produce tambi\xE9n la sal en las salinas naturales por evaporaci\xF3n solar."
  ]
];
const G5_ART = [
  [
    "oasis_esmeralda",
    "Artes Visuales: plano, volumen y claroscuro",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Dar Volumen a una Vasija",
    "Dibujamos un c\xE1ntaro de barro y queremos que parezca tridimensional sobre la hoja plana.",
    "\xBFQu\xE9 recurso pl\xE1stico transforma un c\xEDrculo plano en una esfera con sensaci\xF3n de volumen 3D?",
    [
      "El pasaje gradual de luz a sombra (claroscuro) siguiendo la forma curva",
      "Dejar toda la hoja en blanco sin trazo",
      "Pintar todo con un \xFAnico negro parejo sin brillo"
    ],
    0,
    "Ventana para aprender: El claroscuro (zona iluminada, medio tono, sombra propia y sombra proyectada) crea ilusi\xF3n de volumen.",
    "\xA1Gran dominio del sombreado!",
    "Observen d\xF3nde da la luz sobre un objeto redondo cerca de ustedes."
  ],
  [
    "diques_flotantes",
    "M\xFAsica: melod\xEDa, ritmo y textura vocal",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Cantar en Canon a Dos Voces",
    "En clase cantamos una canci\xF3n tradicional mendocina empezando en distintos momentos.",
    "\xBFEn qu\xE9 consiste cantar un CANON grupal?",
    [
      "Un grupo empieza la melod\xEDa y el segundo grupo entra unos compases despu\xE9s cantando exactamente lo mismo",
      "Todos gritan palabras diferentes sin melod\xEDa",
      "Solo canta una persona mientras los dem\xE1s tapan sus o\xEDdos"
    ],
    0,
    "Ventana para aprender: El canon genera armon\xEDa polif\xF3nica escuchando atentamente al otro grupo para mantener el pulso com\xFAn.",
    "\xA1Trabajo musical colaborativo!",
    "Intenten decir en canon corto una frase r\xEDtmica de 4 tiempos."
  ],
  [
    "desierto_secano",
    "Artes Visuales: perspectiva por superposici\xF3n y tama\xF1o",
    "Resoluci\xF3n de Problemas",
    "Yo Amo Mendoza",
    "Profundidad en el Desierto",
    "Pintamos un paisaje donde hay un algarrobo cerca y la cordillera muy lejos.",
    "\xBFC\xF3mo logramos sensaci\xF3n de lejan\xEDa y profundidad en un dibujo de paisaje?",
    [
      "Dibujando m\xE1s grandes y n\xEDtidos los elementos cercanos, y m\xE1s peque\xF1os y suaves los lejanos (y superponiendo planos)",
      "Dibujando los cerros m\xE1s grandes que el primer plano y flotando sin horizonte",
      "Poniendo todo del mismo tama\xF1o exacto en fila"
    ],
    0,
    "Ventana para aprender: La disminuci\xF3n de tama\xF1o, la superposici\xF3n de figuras y los tonos m\xE1s azulados en la lejan\xEDa crean profundidad.",
    "\xA1Perspectiva atmosf\xE9rica lograda!",
    "Miren la escena 3D del juego: noten c\xF3mo se achica lo que est\xE1 lejos."
  ],
  [
    "cordillera_cristal",
    "Teatro: escenograf\xEDa, utiler\xEDa y vestuario",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Montar Nuestra Obra Escolar",
    "Preparamos una obra breve sobre el cuidado del agua usando materiales reutilizables.",
    "En teatro, \xBFqu\xE9 diferencia hay entre la ESCENOGRAF\xCDA y la UTILER\xCDA?",
    [
      "La escenograf\xEDa ambienta el lugar de la escena y la utiler\xEDa son los objetos que manipulan los actores (ej. un farol o mapa)",
      "La escenograf\xEDa son las entradas y la utiler\xEDa el micr\xF3fono del director",
      "No existe ninguna diferencia"
    ],
    0,
    "Ventana para aprender: El tel\xF3n o \xE1rboles de fondo son escenograf\xEDa; la cantimplora o varita que usa el actor en escena es utiler\xEDa.",
    "\xA1Producci\xF3n teatral organizada!",
    "\xBFQu\xE9 objeto sencillo del aula podr\xEDan usar como utiler\xEDa m\xE1gica?"
  ],
  [
    "oasis_esmeralda",
    "M\xFAsica: ritmos folcl\xF3ricos de Cuyo",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Cueca, Tonada y Gato Cuyano",
    "Escuchamos m\xFAsica tradicional de Mendoza con atenci\xF3n a su car\xE1cter expresivo.",
    "\xBFQu\xE9 caracter\xEDstica distingue a la TONADA cuyana frente a danzas r\xE1pidas como el gato?",
    [
      "Es una canci\xF3n l\xEDrica cantada (no se baila) con letras po\xE9ticas y cogollo de saludo afectuoso",
      "Es una marcha militar sin voz",
      "Se toca \xFAnicamente con tambores electr\xF3nicos"
    ],
    0,
    'Ventana para aprender: La tonada es un tesoro cantado de Cuyo donde al final se dedica un "cogollo" cari\xF1oso a alguien presente.',
    "\xA1Cultura musical mendocina viva!",
    "Inventen un saludo rimado corto tipo cogollo para un amigo."
  ],
  [
    "diques_flotantes",
    "Artes Visuales: colores complementarios",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Contraste M\xE1ximo en Afiches",
    "Dise\xF1amos un cartel llamativo para concientizar sobre el cuidado del agua.",
    "En el c\xEDrculo crom\xE1tico, \xBFqu\xE9 pareja forma colores COMPLEMENTARIOS (opuestos) de mayor contraste visual?",
    ["Azul y Naranja (o Rojo y Verde, o Violeta y Amarillo)", "Azul marino y Celeste claro", "Blanco y Gris"],
    0,
    "Ventana para aprender: Los complementarios est\xE1n enfrentados en el c\xEDrculo crom\xE1tico; ponerlos juntos hace que ambos vibren con m\xE1xima intensidad.",
    "\xA1Dise\xF1o gr\xE1fico expresivo!",
    "Busquen un par de colores complementarios en la ropa o afiches del sal\xF3n."
  ],
  [
    "desierto_secano",
    "Danza: coreograf\xEDa grupal y figuras",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Figuras en Ronda y Espejo",
    "Creamos una secuencia de 16 tiempos en peque\xF1os grupos.",
    "\xBFPara qu\xE9 sirve acordar una secuencia coreogr\xE1fica entre todo el grupo?",
    [
      "Para coordinar entradas, desplazamientos y figuras cuidando el ritmo com\xFAn y a los compa\xF1eros",
      "Para que cada uno corra hacia cualquier lado sin mirar",
      "Para quedarse quietos toda la m\xFAsica"
    ],
    0,
    "Ventana para aprender: En danza grupal, la escucha musical y la conexi\xF3n visual con el equipo hacen armoniosa la figura.",
    "\xA1Coordinaci\xF3n art\xEDstica en equipo!",
    "Prueben sincronizar 4 pasos suaves hacia la derecha y 4 aplausos."
  ],
  [
    "cordillera_cristal",
    "Artes Visuales: retrato y proporciones del rostro",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Autorretrato del Guardi\xE1n",
    "Dibujamos nuestro rostro usando l\xEDneas gu\xEDa suaves antes de detallar rasgos.",
    "Aproximadamente, \xBFa qu\xE9 altura del \xF3valo de la cabeza se ubican los ojos en un retrato frontal?",
    ["Cerca de la l\xEDnea media horizontal (a la mitad entre la coronilla y el ment\xF3n)", "Pegados arriba en la frente", "Debajo de la boca"],
    0,
    "Ventana para aprender: Solemos dibujar los ojos muy arriba por h\xE1bito, pero la frente y el cabello ocupan casi la mitad superior.",
    "\xA1Gran truco de dibujo anat\xF3mico!",
    "Compru\xE9benlo suavemente observando la distancia de la frente al ment\xF3n."
  ],
  [
    "oasis_esmeralda",
    "M\xFAsica: intensidades (matices p, mf, f)",
    "Comunicaci\xF3n",
    "Convivencia y Cuidado",
    "Crescendo como el Viento",
    "Interpretamos una pieza sonora pasando gradualmente de suave (piano) a fuerte (forte).",
    "\xBFC\xF3mo se llama el recurso expresivo donde el sonido crece poco a poco de suave a fuerte?",
    ["Crescendo", "Silencio absoluto", "Desafinaci\xF3n"],
    0,
    "Ventana para aprender: Los matices din\xE1micos (piano, mezzoforte, forte, crescendo, diminuendo) dan emoci\xF3n a la m\xFAsica.",
    "\xA1Expresividad musical lograda!",
    "Hagan un aplauso continuo en crescendo durante 5 segundos."
  ],
  [
    "diques_flotantes",
    "Medios audiovisuales: historieta y vi\xF1etas",
    "Comunicaci\xF3n",
    "Ciudadan\xEDa Digital",
    "Historieta del Agua Limpia",
    "Creamos una historieta de 4 vi\xF1etas contando una aventura en el Oasis.",
    "En una historieta, \xBFqu\xE9 forma de globo se usa habitualmente cuando el personaje solo est\xE1 PENSANDO en silencio?",
    ["Globo con forma de nube y burbujitas hacia la cabeza", "Globo con picos puntiagudos de grito", "Sin ning\xFAn globo ni dibujo"],
    0,
    "Ventana para aprender: Los globos comunican intenci\xF3n: contorno liso (habla), nube (pensamiento), picos (grito o sorpresa).",
    "\xA1Lenguaje del c\xF3mic dominado!",
    "\xBFQu\xE9 onomatopeya usar\xEDan para el chapoteo de un bote en el agua? (\xA1SPLASH!)."
  ]
];
const G5_EFI = [
  [
    "oasis_esmeralda",
    "Atletismo: regulaci\xF3n del ritmo de carrera",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Correr sin Quedarse sin Aire",
    "Participamos en una carrera de resistencia moderada alrededor del patio durante 6 minutos.",
    "\xBFQu\xE9 estrategia inteligente permite completar una carrera de varios minutos sin agotarse en la primera vuelta?",
    [
      "Mantener un trote constante y parejo acorde a nuestra respiraci\xF3n",
      "Salir a velocidad m\xE1xima los primeros 10 segundos y parar",
      "Contener la respiraci\xF3n en toda la vuelta"
    ],
    0,
    "Ventana para aprender: Regular el ritmo (aer\xF3bico) permite que el ox\xEDgeno llegue de forma sostenida a los m\xFAsculos.",
    "\xA1Resistencia aer\xF3bica inteligente!",
    "Prueben caminar al ritmo tranquilo de su propia respiraci\xF3n."
  ],
  [
    "diques_flotantes",
    "Juego limpio y respeto arbitral",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Fair Play en el Torneo Escolar",
    "Durante un encuentro deportivo amistoso surge una jugada dudosa en la l\xEDnea.",
    "\xBFQu\xE9 actitud demuestra verdadero JUEGO LIMPIO (Fair Play) en 5\xB0 grado?",
    [
      "Reconocer si la pelota sali\xF3, respetar las decisiones y felicitar al rival al terminar",
      "Discutir a los gritos para sacar ventaja",
      "Burlarse del equipo que perdi\xF3"
    ],
    0,
    "Ventana para aprender: El deporte formativo ense\xF1a honestidad, respeto por las reglas y trato digno tanto al ganar como al perder.",
    "\xA1Verdadero deportista mendocino!",
    "Acuerden felicitar siempre al otro equipo al finalizar un partido."
  ],
  [
    "desierto_secano",
    "Iniciaci\xF3n deportiva: desmarque y pase",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "Buscar el Espacio Libre",
    "Jugamos un partido reducido de pases con la mano o el pie.",
    "Si tu compa\xF1ero tiene la pelota y est\xE1 rodeado de defensores, \xBFqu\xE9 pod\xE9s hacer para ayudarlo?",
    [
      "Desmarcarte movi\xE9ndote hacia un espacio libre donde pueda darte un pase seguro",
      "Esconderte detr\xE1s del defensor rival",
      "Quedarte sentado mirando"
    ],
    0,
    "Ventana para aprender: Moverse hacia espacios libres crea l\xEDneas de pase y convierte el juego en un verdadero trabajo de equipo.",
    "\xA1Inteligencia t\xE1ctica en equipo!",
    "Recuerden levantar la vista antes de pasar la pelota."
  ],
  [
    "cordillera_cristal",
    "Prevenci\xF3n solar y actividad al aire libre",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Cuidarse bajo el Sol Mendocino",
    "Mendoza tiene much\xEDsimos d\xEDas soleados al a\xF1o y mayor radiaci\xF3n en zonas altas.",
    "\xBFQu\xE9 medidas cuidan nuestra piel y cuerpo cuando hacemos actividades al sol?",
    [
      "Usar gorra, protector solar, hidratarse con agua y evitar las horas de sol extremo del mediod\xEDa",
      "Tomar sol sin protecci\xF3n a las 13 hs en verano",
      "No tomar agua en toda la tarde"
    ],
    0,
    "Ventana para aprender: Gorra, agua y protecci\xF3n solar cuidan nuestra salud disfrutando el sol con responsabilidad.",
    "\xA1Salud preventiva al aire libre!",
    "Revisen en qu\xE9 horario conviene programar partidos en verano (ma\xF1ana temprano o tarde)."
  ],
  [
    "oasis_esmeralda",
    "Elongaci\xF3n y flexibilidad suave",
    "Aprender a Aprender",
    "Alimentaci\xF3n Saludable",
    "Estirar Despu\xE9s de Jugar",
    "Finalizamos el partido y dedicamos 5 minutos a estirar piernas y espalda.",
    "\xBFC\xF3mo se realiza correctamente una elongaci\xF3n muscular segura?",
    [
      "De forma suave y sostenida sin rebotes bruscos ni sentir dolor agudo",
      "Dando tirones r\xE1pidos y violentos",
      "Saltando sobre un compa\xF1ero"
    ],
    0,
    "Ventana para aprender: Estirar sin rebotes entre 10 y 15 segundos relaja los m\xFAsculos y mantiene la flexibilidad articular.",
    "\xA1Cuidado muscular excelente!",
    "Estiren suave los brazos hacia arriba durante 5 segundos."
  ],
  [
    "diques_flotantes",
    "Relevos y coordinaci\xF3n grupal",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "La Posta del Oasis",
    "Corremos una carrera de postas entregando el testimonio al siguiente compa\xF1ero.",
    "\xBFQu\xE9 detalle clave hace que la entrega del testimonio sea veloz y segura?",
    [
      "Coordinar con la mirada y entregarlo firme en la mano dentro de la zona de relevo",
      "Arrojarlo por el aire desde 10 metros",
      "Soltarlo al piso antes de llegar"
    ],
    0,
    "Ventana para aprender: La comunicaci\xF3n visual y la entrega segura en mano evitan ca\xEDdas y ganan fluidez grupal.",
    "\xA1Gran coordinaci\xF3n de equipo!",
    "Ch\xF3quense las manos suavemente como se\xF1al de relevo."
  ],
  [
    "desierto_secano",
    "Postura saludable al cargar la mochila",
    "Compromiso y Responsabilidad",
    "Alimentaci\xF3n Saludable",
    "Cuidar Nuestra Columna Vertebral",
    "Todos los d\xEDas cargamos libros y \xFAtiles en la mochila escolar.",
    "\xBFCu\xE1l es la forma correcta de llevar la mochila para cuidar la espalda?",
    [
      "Usando ambas tiras acolchadas sobre los dos hombros y llevando solo lo necesario del d\xEDa",
      "Colgada de un solo hombro y arrastr\xE1ndola de costado",
      "Cargando piedras pesadas sin raz\xF3n"
    ],
    0,
    "Ventana para aprender: Repartir el peso sim\xE9tricamente sobre ambos hombros previene dolores cervicales y desviaciones posturales.",
    "\xA1Salud postural incorporada!",
    "Revisen hoy si su mochila lleva cosas que no necesitan ma\xF1ana."
  ],
  [
    "cordillera_cristal",
    "Primeros auxilios b\xE1sicos escolares",
    "Compromiso y Responsabilidad",
    "Convivencia y Cuidado",
    "Actuar con Calma ante un Golpe",
    "Durante un juego un compa\xF1ero se cae y se raspa la rodilla.",
    "\xBFQu\xE9 debemos hacer inmediatamente ante la lesi\xF3n de un compa\xF1ero?",
    [
      "Detener el juego, acompa\xF1ar con calma, avisar al docente y lavar el rasp\xF3n con agua limpia",
      "Seguir jugando alrededor y burlarse",
      "Poner tierra sucia sobre la herida"
    ],
    0,
    "Ventana para aprender: Cuidar al compa\xF1ero herido y avisar r\xE1pido a un adulto responsable es prioridad absoluta sobre cualquier tanteador.",
    "\xA1Empat\xEDa y cuidado primero!",
    "\xBFD\xF3nde est\xE1 el botiqu\xEDn escolar en su escuela?"
  ],
  [
    "oasis_esmeralda",
    "Juegos tradicionales regionales",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Rescatar Juegos sin Pantallas",
    "En el patio compartimos juegos tradicionales como rayuela, el\xE1stico, quemado o mancha.",
    "\xBFQu\xE9 valor tienen los juegos tradicionales aprendidos de padres y abuelos?",
    [
      "Conectan generaciones, fomentan el movimiento creativo y no requieren objetos costosos",
      "Solo pueden jugarse en computadoras caras",
      "Impiden hablar con los amigos"
    ],
    0,
    "Ventana para aprender: Los juegos populares transmiten cultura viva y promueven actividad f\xEDsica inclusiva.",
    "\xA1Cultura l\xFAdica viva!",
    "\xBFCu\xE1l es su juego de patio favorito para el recreo?"
  ],
  [
    "diques_flotantes",
    "Equilibrio entre juego activo y descanso",
    "Pensamiento Cr\xEDtico",
    "Ciudadan\xEDa Digital",
    "Tiempo Saludable de Pantallas",
    "Disfrutamos videojuegos educativos como este, deportes al aire libre y sue\xF1o reparador.",
    "\xBFQu\xE9 rutina diaria equilibra mejor el uso de pantallas para cuidar ojos, sue\xF1o y cuerpo?",
    [
      "Hacer pausas activas cada 30-40 min, jugar al aire libre y apagar pantallas antes de dormir",
      "Pasar 8 horas seguidas de madrugada frente a la pantalla",
      "No salir nunca a tomar aire fresco"
    ],
    0,
    "Ventana para aprender: La ciudadan\xEDa digital saludable combina tecnolog\xEDa \xFAtil con movimiento f\xEDsico, juego cara a cara y buen descanso.",
    "\xA1Equilibrio digital saludable!",
    "Parpadeen, miren un punto lejano por la ventana 10 segundos y descansen la vista."
  ]
];
const G5_ING = [
  [
    "oasis_esmeralda",
    "Daily routines (Present Simple)",
    "Comunicaci\xF3n",
    "Alimentaci\xF3n Saludable",
    "A Guardian\u2019s Daily Routine",
    "Contamos en ingl\xE9s qu\xE9 hacemos cada ma\xF1ana antes de llegar a la escuela.",
    "\xBFCu\xE1l oraci\xF3n est\xE1 bien escrita en Present Simple para hablar de tu rutina?",
    ["I wake up at seven and drink water.", "I waking up yesterday at seven.", "I drinks water always."],
    0,
    'Ventana para aprender: Con "I" usamos el verbo base (wake up, drink), reservando la -s final para he/she/it.',
    "Excellent routine!",
    'Cuenten a qu\xE9 hora se despiertan en ingl\xE9s: "I wake up at...".'
  ],
  [
    "diques_flotantes",
    "Comparing adjectives (-er / more)",
    "Pensamiento Cr\xEDtico",
    "Yo Amo Mendoza",
    "Higher Than the Hills",
    "Comparamos el Cerro Aconcagua con las sierras cercanas.",
    'Completa la comparaci\xF3n en ingl\xE9s: "Mount Aconcagua is ___ than Cerro Arco."',
    ["higher (m\xE1s alto)", "highestest", "more small"],
    0,
    "Ventana para aprender: Para adjetivos cortos como HIGH (alto), formamos el comparativo agregando -ER + than (higher than).",
    "High five! Higher than!",
    'Comparen dos objetos: "A tree is taller than a flower."'
  ],
  [
    "desierto_secano",
    "Eco-actions (Imperatives)",
    "Compromiso y Responsabilidad",
    "Cultura del Agua",
    "Eco-Posters in English",
    "Dise\xF1amos carteles biling\xFCes para el pasillo de la escuela.",
    '\xBFQu\xE9 significa la consigna ambiental "TURN OFF THE TAP AND RECYCLE"?',
    ["Cerr\xE1 la canilla y recicl\xE1", "Encend\xE9 todas las luces", "Tir\xE1 agua al patio"],
    0,
    "Ventana para aprender: TURN OFF = cerrar/apagar; TAP = canilla/grifo; RECYCLE = reciclar.",
    "Eco-champion in English!",
    'Se\xF1alen "Turn off the lights" al salir del aula.'
  ],
  [
    "cordillera_cristal",
    "Giving directions",
    "Resoluci\xF3n de Problemas",
    "Educaci\xF3n Vial",
    "How to Get to the Museum",
    "Ayudamos a un turista a encontrar la plaza en ingl\xE9s.",
    'Si le dec\xEDs "Go straight and turn left at the corner", \xBFqu\xE9 camino debe seguir?',
    [
      "Ir derecho y doblar a la izquierda en la esquina",
      "Retroceder y saltar una cerca",
      "Doblar a la derecha en la autopista"
    ],
    0,
    "Ventana para aprender: GO STRAIGHT = segu\xED derecho; TURN LEFT = dobl\xE1 a la izquierda; TURN RIGHT = a la derecha.",
    "Great guide!",
    'Se\xF1alen con la mano "Turn left" y "Turn right".'
  ],
  [
    "oasis_esmeralda",
    "Telling the time",
    "Resoluci\xF3n de Problemas",
    "Convivencia y Cuidado",
    "Clock Check",
    "El reloj de la torre marca las 9:30 AM, hora del recreo saludable.",
    "\xBFC\xF3mo decimos las 9:30 en ingl\xE9s?",
    ["Half past nine (nine thirty)", "Quarter to two", "Twelve o\u2019clock"],
    0,
    'Ventana para aprender: "Half past nine" (media hora pasada las nueve) o "nine thirty" indican las 9:30.',
    "Right on time!",
    "\xBFA qu\xE9 hora empieza su clase? D\xEDganlo en ingl\xE9s."
  ],
  [
    "diques_flotantes",
    "Frequency adverbs (always, sometimes, never)",
    "Compromiso y Responsabilidad",
    "Ciudadan\xEDa Digital",
    "Online Safety Rules",
    "Repasamos buenas costumbres en internet usando adverbios de frecuencia.",
    'Completa con sentido seguro: "I ___ share my password with strangers."',
    ["NEVER (nunca)", "ALWAYS (siempre)", "OFTEN (a menudo)"],
    0,
    "Ventana para aprender: NEVER significa nunca. \xA1Nunca compartimos contrase\xF1as ni datos personales online!",
    "Smart and safe!",
    "Digan una cosa buena que hacen ALWAYS (siempre) por el planeta."
  ],
  [
    "desierto_secano",
    "Animals and habitats",
    "Aprender a Aprender",
    "Yo Amo Mendoza",
    "Desert Wildlife",
    "Hacemos fichas biling\xFCes de animales de nuestro secano.",
    'Lee la pista: "It lives in the desert, runs fast and eats plants." \xBFQu\xE9 animal de Mendoza describe?',
    ["A guanaco", "A whale", "A penguin"],
    0,
    "Ventana para aprender: Desert (desierto), runs fast (corre r\xE1pido), eats plants (come plantas) describe al guanaco.",
    "Awesome wildlife clue!",
    'Describan otro animal usando 2 palabras en ingl\xE9s (ej. "big bird").'
  ],
  [
    "cordillera_cristal",
    "Countable and uncountable (water, apples)",
    "Pensamiento Cr\xEDtico",
    "Cultura del Agua",
    "How Much Water?",
    "Preguntamos cu\xE1nto recurso tenemos disponible en la mochila.",
    "Para preguntar por cantidad de AGUA (sustantivo incontable), \xBFqu\xE9 pregunta es correcta?",
    ["How MUCH water do we have?", "How MANY waters are there?", "Who water is it?"],
    0,
    "Ventana para aprender: Usamos HOW MUCH con l\xEDquidos o cosas incontables (water, milk, sand) y HOW MANY con cosas contables (apples, bottles).",
    "Spot on grammar!",
    'Prueben preguntar por botellas contables: "How many bottles?"'
  ],
  [
    "oasis_esmeralda",
    "Third person singular (he/she)",
    "Comunicaci\xF3n",
    "Yo Amo Mendoza",
    "Meet Sofia and Mateo",
    "Presentamos a los guardianes del oasis hablando en tercera persona.",
    '\xBFQu\xE9 opci\xF3n completa correctamente: "Mateo ___ the trees every morning"?',
    ["waters (riega)", "water", "watering"],
    0,
    "Ventana para aprender: En Present Simple con he / she / it (Mateo = he), el verbo agrega -s: Mateo WATERS the trees.",
    "Great sentence!",
    "Cuenten algo que hace un amigo usando he/she + verbo con -s."
  ],
  [
    "diques_flotantes",
    "Feelings and empathy",
    "Trabajo con otros",
    "Convivencia y Cuidado",
    "How Are You Today?",
    "Escuchamos c\xF3mo se siente nuestro equipo antes de empezar un desaf\xEDo.",
    'Si un compa\xF1ero dice "I feel WORRIED about the test", \xBFc\xF3mo pod\xE9s ayudarlo en ingl\xE9s?',
    ['"Don\u2019t worry! Let\u2019s practice together."', '"Go away!"', '"I don\u2019t care."'],
    0,
    'Ventana para aprender: "Let\u2019s practice together" (\xA1Practiquemos juntos!) muestra empat\xEDa y colaboraci\xF3n.',
    "Teamwork in any language!",
    'D\xEDganse con una sonrisa: "Let\u2019s work together!"'
  ]
];
const CURRICULUM_CYCLE_2 = [
  // 4° Grado (70)
  ...buildGradeAreaChallenges(4, 2, "Matem\xE1tica", "mat", 25, G4_MAT),
  ...buildGradeAreaChallenges(4, 2, "Lengua", "len", 25, G4_LEN),
  ...buildGradeAreaChallenges(4, 2, "Sociedad, Ambiente y Ciudadan\xEDa", "soc", 25, G4_SOC),
  ...buildGradeAreaChallenges(4, 2, "Naturaleza, Ambiente y Ciudadan\xEDa", "nat", 25, G4_NAT),
  ...buildGradeAreaChallenges(4, 2, "Educaci\xF3n Art\xEDstica", "art", 25, G4_ART),
  ...buildGradeAreaChallenges(4, 2, "Educaci\xF3n F\xEDsica", "efi", 25, G4_EFI),
  ...buildGradeAreaChallenges(4, 2, "Lengua Extranjera", "ing", 25, G4_ING),
  // 5° Grado (70)
  ...buildGradeAreaChallenges(5, 2, "Matem\xE1tica", "mat", 30, G5_MAT),
  ...buildGradeAreaChallenges(5, 2, "Lengua", "len", 30, G5_LEN),
  ...buildGradeAreaChallenges(5, 2, "Sociedad, Ambiente y Ciudadan\xEDa", "soc", 30, G5_SOC),
  ...buildGradeAreaChallenges(5, 2, "Naturaleza, Ambiente y Ciudadan\xEDa", "nat", 30, G5_NAT),
  ...buildGradeAreaChallenges(5, 2, "Educaci\xF3n Art\xEDstica", "art", 30, G5_ART),
  ...buildGradeAreaChallenges(5, 2, "Educaci\xF3n F\xEDsica", "efi", 30, G5_EFI),
  ...buildGradeAreaChallenges(5, 2, "Lengua Extranjera", "ing", 30, G5_ING)
];
export {
  CURRICULUM_CYCLE_2
};
