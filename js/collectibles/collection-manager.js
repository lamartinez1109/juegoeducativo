/**
 * Álbum "Mi Colección Mágica" — flora nativa mendocina, fauna autóctona,
 * paisajes, cultura Huarpe y reliquias del Corazón del Oasis.
 */

export const COLLECTION_CATEGORIES = [
  { id: 'flora', label: 'Flora Nativa' },
  { id: 'fauna', label: 'Fauna Autóctona' },
  { id: 'paisaje', label: 'Paisajes' },
  { id: 'cultura', label: 'Cultura y Objetos' },
];

export const COLLECTION_ITEMS = [
  {
    id: 'col_alamo',
    category: 'flora',
    name: 'Álamo Mendocino',
    accent: '#059669',
    icon: 'tree',
    description: 'Sombra fresca que acompaña las acequias del oasis.',
    fact: 'Los álamos protegen cultivos y calles del viento seco de la región.',
    unlockRule: 'Inicial o visitando Oasis Esmeralda',
  },
  {
    id: 'col_jarilla',
    category: 'flora',
    name: 'Flor de Jarilla',
    accent: '#d97706',
    icon: 'flower',
    description: 'Arbusto emblemático del monte cuyano de flores amarillas.',
    fact: 'Sus hojas resinosas ayudan a conservar agua en climas áridos.',
    unlockRule: 'Hablar con Abuela Rayén o abrir cofre del Secano',
  },
  {
    id: 'col_algarrobo',
    category: 'flora',
    name: 'Algarrobo Dulce',
    accent: '#15803d',
    icon: 'leaf',
    description: 'Árbol ancestral con raíces profundas que unen el suelo.',
    fact: 'Los pueblos originarios elaboran harina y patay con sus vainas.',
    unlockRule: 'Crear el Puente Vivo de Algarrobo',
  },
  {
    id: 'col_cactus',
    category: 'flora',
    name: 'Chaguar y Cardón',
    accent: '#65a30d',
    icon: 'sprout',
    description: 'Plantas resistentes que florecen incluso con muy poca lluvia.',
    fact: 'Guardan agua en sus tallos para sobrevivir en el secano.',
    unlockRule: 'Completar el Herbario del Secano o abrir cofre',
  },
  {
    id: 'col_condor',
    category: 'fauna',
    name: 'Cóndor Andino',
    accent: '#475569',
    icon: 'bird',
    description: 'Gran ave planeadora que cuida las alturas de la Cordillera.',
    fact: 'Sus alas abiertas pueden superar los 3 metros de ancho.',
    unlockRule: 'Visitar Cordillera de Cristal',
  },
  {
    id: 'col_pichiciego',
    category: 'fauna',
    name: 'Pichiciego Menor',
    accent: '#e11d48',
    icon: 'star',
    description: 'El armadillo más pequeño del mundo, tesoro de Mendoza.',
    fact: 'Vive bajo la arena tibia del secano y es una especie muy protegida.',
    unlockRule: 'Explorar Desierto del Secano',
  },
  {
    id: 'col_guanaco',
    category: 'fauna',
    name: 'Guanaco Cordillerano',
    accent: '#b45309',
    icon: 'mountain',
    description: 'Viajero ágil de las sierras y mesetas andinas.',
    fact: 'Se mueve en grupos y ayuda a dispersar semillas nativas.',
    unlockRule: 'Completar 3 desafíos curriculares',
  },
  {
    id: 'col_pez',
    category: 'fauna',
    name: 'Vida de las Acequias',
    accent: '#0284c7',
    icon: 'drop',
    description: 'Pequeños organismos que indican agua limpia y fresca.',
    fact: 'Mantener las acequias sin basura cuida todo el ecosistema urbano.',
    unlockRule: 'Completar 1 portal en Oasis Esmeralda',
  },
  {
    id: 'col_acequia',
    category: 'paisaje',
    name: 'Red de Acequias',
    accent: '#0ea5e9',
    icon: 'wave',
    description: 'Canales heredados que distribuyen el agua de deshielo.',
    fact: 'Convirtieron una zona desértica en un oasis lleno de árboles.',
    unlockRule: 'Completar el primer portal',
  },
  {
    id: 'col_dique',
    category: 'paisaje',
    name: 'Dique y Energía Limpia',
    accent: '#2563eb',
    icon: 'bolt',
    description: 'Embalse donde la fuerza del agua y el sol generan energía.',
    fact: 'En Mendoza el agua se usa para riego, consumo y energía hidroeléctrica.',
    unlockRule: 'Visitar Diques Flotantes',
  },
  {
    id: 'col_aconcagua',
    category: 'paisaje',
    name: 'Cerro Aconcagua',
    accent: '#06b6d4',
    icon: 'peak',
    description: 'La montaña más alta de América, guardiana de los glaciares.',
    fact: 'Sus nieves eternas alimentan los ríos que bajan hacia el valle.',
    unlockRule: 'Restaurar Cordillera de Cristal',
  },
  {
    id: 'col_glaciar',
    category: 'paisaje',
    name: 'Glaciares de Altura',
    accent: '#0891b2',
    icon: 'crystal',
    description: 'Grandes reservas de agua dulce en la Cordillera.',
    fact: 'Cuidar los glaciares protege el agua para las futuras generaciones.',
    unlockRule: 'Abrir el cofre legendario de la Cordillera',
  },
  {
    id: 'col_huarpe',
    category: 'cultura',
    name: 'Cestería Huarpe',
    accent: '#d97706',
    icon: 'weave',
    description: 'Sabiduría ancestral tejida con totora y fibras naturales.',
    fact: 'Los Huarpes fueron los primeros guardianes del agua en Cuyo.',
    unlockRule: 'Visitar el Desierto del Secano',
  },
  {
    id: 'col_bote',
    category: 'cultura',
    name: 'Bote a Vapor del Canal',
    accent: '#0284c7',
    icon: 'compass',
    description: 'Invención creada en la Varita con Agua y Cristal Solar.',
    fact: 'El calor transforma el agua líquida en vapor capaz de mover motores.',
    unlockRule: 'Fabricar el Bote a Vapor',
  },
  {
    id: 'col_faro',
    category: 'cultura',
    name: 'Faro de Cristal Andino',
    accent: '#f59e0b',
    icon: 'beacon',
    description: 'Luz que guía el paso hacia las cumbres nevadas.',
    fact: 'La luz se refleja y ayuda a orientarnos incluso con niebla.',
    unlockRule: 'Fabricar el Faro Andino',
  },
  {
    id: 'col_corazon',
    category: 'cultura',
    name: 'Corazón del Oasis',
    accent: '#10b981',
    icon: 'heart',
    description: 'Fuente mágica que une a las cuatro islas de Mendoza.',
    fact: 'Se recompone cuando colaboramos, exploramos y cuidamos el ambiente.',
    unlockRule: 'Restaurar las 4 islas o reunir fragmentos en cofres',
  },
];

export function renderCollectionSvg(icon, color = '#0284c7') {
  const shapes = {
    tree: `<path d="M24 6l12 18h-7l9 12H10l9-12h-7z" fill="${color}" opacity="0.9"/><rect x="21" y="34" width="6" height="9" rx="1.5" fill="#78350f"/>`,
    flower: `<circle cx="24" cy="14" r="6" fill="${color}"/><circle cx="33" cy="22" r="6" fill="${color}"/><circle cx="29" cy="32" r="6" fill="${color}"/><circle cx="19" cy="32" r="6" fill="${color}"/><circle cx="15" cy="22" r="6" fill="${color}"/><circle cx="24" cy="24" r="5" fill="#fde047"/>`,
    leaf: `<path d="M12 36C12 18 24 10 38 8c-2 16-10 28-26 28z" fill="${color}"/><path d="M12 36L32 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
    sprout: `<rect x="20" y="12" width="8" height="28" rx="4" fill="${color}"/><path d="M20 26h-6a3 3 0 01-3-3v-5a3 3 0 016 0v3h3z" fill="${color}"/><path d="M28 22h5a3 3 0 003-3v-4a3 3 0 00-6 0v2h-2z" fill="${color}"/>`,
    bird: `<path d="M6 20c8-8 14-4 18 2 4-6 10-10 18-2-6 2-12 6-18 14-6-8-12-12-18-14z" fill="${color}"/>`,
    star: `<polygon points="24,6 29,18 42,19 32,27 35,40 24,33 13,40 16,27 6,19 19,18" fill="${color}"/>`,
    mountain: `<polygon points="6,38 22,12 38,38" fill="${color}"/><polygon points="18,38 30,20 42,38" fill="${color}" opacity="0.72"/><polygon points="22,12 17,20 27,20" fill="#fff"/>`,
    drop: `<path d="M24 7c6 10 13 17 13 24a13 13 0 01-26 0c0-7 7-14 13-24z" fill="${color}"/>`,
    wave: `<path d="M6 20c6-6 12 6 18 0s12 6 18 0M6 30c6-6 12 6 18 0s12 6 18 0" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`,
    bolt: `<polygon points="27,5 12,26 23,26 20,43 36,21 25,21" fill="${color}"/>`,
    peak: `<polygon points="4,40 24,8 44,40" fill="${color}"/><polygon points="24,8 15,23 21,20 24,25 28,20 33,23" fill="#fff"/>`,
    crystal: `<polygon points="24,6 37,20 24,42 11,20" fill="${color}"/><polygon points="24,6 31,20 24,42" fill="#fff" opacity="0.32"/>`,
    weave: `<rect x="10" y="14" width="28" height="24" rx="4" fill="none" stroke="${color}" stroke-width="3.5"/><path d="M10 22h28M10 30h28M19 14v24M29 14v24" stroke="${color}" stroke-width="2.4"/>`,
    compass: `<circle cx="24" cy="24" r="16" fill="none" stroke="${color}" stroke-width="3.2"/><polygon points="24,11 29,24 24,37 19,24" fill="${color}"/>`,
    beacon: `<polygon points="24,8 30,22 24,36 18,22" fill="${color}"/><rect x="14" y="36" width="20" height="5" rx="2" fill="#475569"/>`,
    heart: `<path d="M24 40S8 29 8 18a9 9 0 0116-5 9 9 0 0116 5c0 11-16 22-16 22z" fill="${color}"/>`,
  };
  return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${shapes[icon] || shapes.star}</svg>`;
}

export function evaluateCollectionUnlocks(saveData, completedChallengesCount = 0) {
  const unlocked = new Set(Array.isArray(saveData?.collectionItems) ? saveData.collectionItems : []);
  const visited = new Set(saveData?.visitedIslands || []);
  const crafted = new Set(saveData?.craftedTools || []);
  const restored = new Set(saveData?.restoredSanctuaries || saveData?.restoredIslandIds || []);
  const portals = saveData?.completedPortalIds?.length || 0;
  const npcs = new Set(saveData?.npcTalkedIds || []);
  const chests = new Set(saveData?.openedChestIds || []);

  if (visited.has('oasis_esmeralda')) unlocked.add('col_alamo');
  if (npcs.has('desierto_secano') || chests.has('chest_secano_1')) unlocked.add('col_jarilla');
  if (crafted.has('puente_vivo')) unlocked.add('col_algarrobo');
  if (chests.has('chest_secano_1') || chests.has('chest_oasis_2')) unlocked.add('col_cactus');
  if (visited.has('cordillera_cristal')) unlocked.add('col_condor');
  if (visited.has('desierto_secano')) {
    unlocked.add('col_pichiciego');
    unlocked.add('col_huarpe');
  }
  if (completedChallengesCount >= 3) unlocked.add('col_guanaco');
  if (portals >= 1) {
    unlocked.add('col_pez');
    unlocked.add('col_acequia');
  }
  if (visited.has('diques_flotantes')) unlocked.add('col_dique');
  if (restored.has('cordillera_cristal')) unlocked.add('col_aconcagua');
  if (chests.has('chest_cordillera_1')) unlocked.add('col_glaciar');
  if (crafted.has('bote_vapor')) unlocked.add('col_bote');
  if (crafted.has('faro_andino')) unlocked.add('col_faro');
  if (restored.size >= 4 || chests.size >= 5) unlocked.add('col_corazon');

  return Array.from(unlocked);
}
