/**
 * Configuración espacial del archipiélago flotante 3D de Mendoza (4 islas extensas).
 * Unidad lógica del mundo: 42 × 39.
 */

export const ELEMENTS = {
  agua_deshielo: {
    id: 'agua_deshielo',
    name: 'Agua de Deshielo',
    shortName: 'Agua',
    description: 'Pura y fresca desde los glaciares de la Cordillera.',
    color: '#0EA5E9',
    accent: '#BAE6FD',
  },
  cristal_solar: {
    id: 'cristal_solar',
    name: 'Cristal Solar',
    shortName: 'Cristal',
    description: 'Guarda la energía luminosa del sol mendocino.',
    color: '#F59E0B',
    accent: '#FDE68A',
  },
  roca_cordillerana: {
    id: 'roca_cordillerana',
    name: 'Roca Cordillerana',
    shortName: 'Roca',
    description: 'Granito firme de los cerros andinos.',
    color: '#64748B',
    accent: '#CBD5E1',
  },
  semilla_nativa: {
    id: 'semilla_nativa',
    name: 'Semilla Nativa',
    shortName: 'Semilla',
    description: 'Brote de algarrobo y jarilla del monte cuyano.',
    color: '#10B981',
    accent: '#A7F3D0',
  },
};

export const ALCHEMY_RECIPES = [
  {
    id: 'bote_vapor',
    name: 'Bote Impulsado por Vapor',
    ingredients: ['agua_deshielo', 'cristal_solar'],
    unlocksBridgeId: 'canal_diques',
    description: 'El calor del Cristal Solar transforma el Agua en vapor limpio.',
    effectText: '¡Navegás el Canal Mágico hacia los Diques Flotantes!',
    color: '#0284C7',
    rewardSparks: 15,
  },
  {
    id: 'puente_vivo',
    name: 'Puente Vivo de Algarrobo',
    ingredients: ['roca_cordillerana', 'semilla_nativa'],
    unlocksBridgeId: 'puente_secano',
    description: 'Raíces fuertes abrazan la roca para tender un paso seguro.',
    effectText: '¡Abriste el paso hacia el Desierto del Secano!',
    color: '#059669',
    rewardSparks: 15,
  },
  {
    id: 'faro_andino',
    name: 'Faro de Cristal Andino',
    ingredients: ['cristal_solar', 'roca_cordillerana'],
    unlocksBridgeId: 'senda_cordillera',
    description: 'Refleja la luz entre las cumbres y revela senderos de hielo.',
    effectText: '¡Iluminaste el camino hacia la Cordillera de Cristal!',
    color: '#D97706',
    rewardSparks: 20,
  },
  {
    id: 'vergel_protector',
    name: 'Vergel Protector del Oasis',
    ingredients: ['agua_deshielo', 'semilla_nativa'],
    description: 'Riega el suelo con cuidado y multiplica la vida del oasis.',
    effectText: '¡El Oasis florece y ganás +25 Chispas de Saber!',
    color: '#16A34A',
    rewardSparks: 25,
  },
];

export const WORLD_BOUNDS = {
  minX: 0,
  maxX: 42,
  minZ: 0,
  maxZ: 39,
};

export const ISLAND_SHORT_NAMES = {
  oasis_esmeralda: 'Oasis',
  diques_flotantes: 'Diques',
  desierto_secano: 'Secano',
  cordillera_cristal: 'Cordillera',
};

export const ISLANDS = [
  {
    id: 'oasis_esmeralda',
    name: 'Oasis Esmeralda',
    subtitle: 'Acequias, arboledas y frutales del valle',
    x: 2,
    y: 22,
    width: 16,
    height: 15,
    topColor: '#34D399',
    edgeLight: '#059669',
    edgeDark: '#065F46',
    accentColor: '#0284C7',
    npcName: 'Don Mateo',
    npcRole: 'Tomero del Oasis',
    npcGreeting: '¡Hola, Guardián! Cuidamos cada gota de agua en las acequias. Explorá todo el valle, juntá elementos y activá los portales.',
  },
  {
    id: 'diques_flotantes',
    name: 'Diques Flotantes',
    subtitle: 'Compuertas, energía limpia y lagos azules',
    x: 24,
    y: 23,
    width: 16,
    height: 14,
    topColor: '#38BDF8',
    edgeLight: '#0284C7',
    edgeDark: '#075985',
    accentColor: '#F59E0B',
    npcName: 'Ing. Valentina',
    npcRole: 'Guardiana de los Diques',
    npcGreeting: 'Usando el Bote de Vapor llegaste al gran dique. ¡Recorré las compuertas y descubrí cómo el sol y el agua generan energía limpia!',
    unlockTool: 'bote_vapor',
    unlockHint: 'Combiná Agua de Deshielo + Cristal Solar en la Varita para cruzar.',
  },
  {
    id: 'desierto_secano',
    name: 'Desierto del Secano',
    subtitle: 'Médanos dorados, algarrobos y cultura Huarpe',
    x: 2,
    y: 2,
    width: 16,
    height: 14,
    topColor: '#FBBF24',
    edgeLight: '#D97706',
    edgeDark: '#92400E',
    accentColor: '#10B981',
    npcName: 'Abuela Rayén',
    npcRole: 'Sabia del Secano',
    npcGreeting: 'El secano es inmenso y guarda vida valiosa: jarilla, pichiciego y sabiduría Huarpe. ¡Aprendamos a cuidarlo!',
    unlockTool: 'puente_vivo',
    unlockHint: 'Combiná Roca Cordillerana + Semilla Nativa en la Varita para cruzar.',
  },
  {
    id: 'cordillera_cristal',
    name: 'Cordillera de Cristal',
    subtitle: 'Nieves eternas, cóndores y cumbres del Aconcagua',
    x: 24,
    y: 2,
    width: 16,
    height: 14,
    topColor: '#E2E8F0',
    edgeLight: '#94A3B8',
    edgeDark: '#475569',
    accentColor: '#06B6D4',
    npcName: 'Kuntur',
    npcRole: 'Vigía de las Cumbres',
    npcGreeting: 'Desde lo alto nacen nuestros ríos. Resolviendo estos desafíos protegés todo el ecosistema mendocino.',
    unlockTool: 'faro_andino',
    unlockHint: 'Combiná Cristal Solar + Roca Cordillerana en la Varita para iluminar el paso.',
  },
];

export const BRIDGES = [
  {
    id: 'canal_diques',
    fromIsland: 'oasis_esmeralda',
    toIsland: 'diques_flotantes',
    x1: 18,
    y1: 29.5,
    x2: 24,
    y2: 29.5,
    requiredTool: 'bote_vapor',
    kind: 'water_canal',
    label: 'Canal del Bote a Vapor',
  },
  {
    id: 'puente_secano',
    fromIsland: 'oasis_esmeralda',
    toIsland: 'desierto_secano',
    x1: 10,
    y1: 22,
    x2: 10,
    y2: 16,
    requiredTool: 'puente_vivo',
    kind: 'living_vine',
    label: 'Puente Vivo al Secano',
  },
  {
    id: 'senda_cordillera',
    fromIsland: 'diques_flotantes',
    toIsland: 'cordillera_cristal',
    x1: 32,
    y1: 23,
    x2: 32,
    y2: 16,
    requiredTool: 'faro_andino',
    kind: 'light_crystal',
    label: 'Senda del Faro Andino',
  },
  {
    id: 'paso_alto',
    fromIsland: 'desierto_secano',
    toIsland: 'cordillera_cristal',
    x1: 18,
    y1: 9,
    x2: 24,
    y2: 9,
    requiredTool: 'faro_andino',
    kind: 'light_crystal',
    label: 'Paso de las Cumbres',
  },
];

export const PORTAL_NODES = [
  { id: 'portal_oasis_1', island: 'oasis_esmeralda', x: 4.8, y: 25.4, label: 'Portal del Acequial', areaHint: 'Matemática' },
  { id: 'portal_oasis_2', island: 'oasis_esmeralda', x: 15.2, y: 25.4, label: 'Portal de las Letras', areaHint: 'Lengua' },
  { id: 'portal_oasis_3', island: 'oasis_esmeralda', x: 10.0, y: 34.4, label: 'Portal del Agua Viva', areaHint: 'Ambiente, Cultura y Tecnología' },

  { id: 'portal_diques_1', island: 'diques_flotantes', x: 27.2, y: 26.8, label: 'Portal de la Compuerta', areaHint: 'Matemática' },
  { id: 'portal_diques_2', island: 'diques_flotantes', x: 36.8, y: 29.8, label: 'Portal del Sonido y Color', areaHint: 'Educación Artística' },
  { id: 'portal_diques_3', island: 'diques_flotantes', x: 31.6, y: 34.6, label: 'Portal de la Energía Limpia', areaHint: 'Ambiente, Cultura y Tecnología' },

  { id: 'portal_secano_1', island: 'desierto_secano', x: 4.8, y: 6.2, label: 'Portal de la Jarilla', areaHint: 'Lengua' },
  { id: 'portal_secano_2', island: 'desierto_secano', x: 15.2, y: 6.2, label: 'Portal del Movimiento', areaHint: 'Educación Física' },
  { id: 'portal_secano_3', island: 'desierto_secano', x: 10.0, y: 13.5, label: 'Portal de la Memoria Huarpe', areaHint: 'Ambiente, Cultura y Tecnología' },

  { id: 'portal_cordillera_1', island: 'cordillera_cristal', x: 27.2, y: 6.2, label: 'Portal del Cóndor', areaHint: 'Lengua Extranjera' },
  { id: 'portal_cordillera_2', island: 'cordillera_cristal', x: 36.8, y: 9.2, label: 'Portal del Aconcagua', areaHint: 'Educación Artística' },
  { id: 'portal_cordillera_3', island: 'cordillera_cristal', x: 32.0, y: 13.5, label: 'Portal del Glaciar', areaHint: 'Matemática' },
];

export const ELEMENTAL_PICKUPS = [
  { id: 'el_1', element: 'agua_deshielo', island: 'oasis_esmeralda', x: 5.5, y: 31.8 },
  { id: 'el_2', element: 'cristal_solar', island: 'oasis_esmeralda', x: 15.6, y: 31.8 },
  { id: 'el_3', element: 'roca_cordillerana', island: 'oasis_esmeralda', x: 4.2, y: 34.8 },
  { id: 'el_4', element: 'semilla_nativa', island: 'oasis_esmeralda', x: 14.2, y: 23.8 },
  { id: 'el_5', element: 'cristal_solar', island: 'oasis_esmeralda', x: 16.2, y: 34.8 },
  { id: 'el_6', element: 'semilla_nativa', island: 'oasis_esmeralda', x: 7.4, y: 23.8 },

  { id: 'el_7', element: 'agua_deshielo', island: 'diques_flotantes', x: 26.4, y: 34.2 },
  { id: 'el_8', element: 'cristal_solar', island: 'diques_flotantes', x: 37.6, y: 25.4 },
  { id: 'el_9', element: 'roca_cordillerana', island: 'diques_flotantes', x: 35.8, y: 34.4 },

  { id: 'el_10', element: 'semilla_nativa', island: 'desierto_secano', x: 4.2, y: 12.6 },
  { id: 'el_11', element: 'roca_cordillerana', island: 'desierto_secano', x: 15.8, y: 12.6 },
  { id: 'el_12', element: 'cristal_solar', island: 'desierto_secano', x: 10.0, y: 8.6 },

  { id: 'el_13', element: 'cristal_solar', island: 'cordillera_cristal', x: 26.4, y: 12.6 },
  { id: 'el_14', element: 'agua_deshielo', island: 'cordillera_cristal', x: 37.6, y: 5.2 },
  { id: 'el_15', element: 'roca_cordillerana', island: 'cordillera_cristal', x: 36.2, y: 13.4 },
  { id: 'el_16', element: 'semilla_nativa', island: 'cordillera_cristal', x: 28.4, y: 3.8 },
];

export const SPARK_PICKUPS = [
  { id: 'sp_1', island: 'oasis_esmeralda', x: 7.5, y: 27.2 },
  { id: 'sp_2', island: 'oasis_esmeralda', x: 12.8, y: 27.2 },
  { id: 'sp_3', island: 'oasis_esmeralda', x: 10.0, y: 26.5 },
  { id: 'sp_4', island: 'oasis_esmeralda', x: 6.2, y: 33.4 },
  { id: 'sp_5', island: 'oasis_esmeralda', x: 13.8, y: 33.4 },

  { id: 'sp_6', island: 'diques_flotantes', x: 29.8, y: 29.8 },
  { id: 'sp_7', island: 'diques_flotantes', x: 33.6, y: 28.2 },
  { id: 'sp_8', island: 'diques_flotantes', x: 28.4, y: 32.8 },
  { id: 'sp_9', island: 'diques_flotantes', x: 35.4, y: 32.2 },
  { id: 'sp_10', island: 'diques_flotantes', x: 32.0, y: 26.2 },

  { id: 'sp_11', island: 'desierto_secano', x: 10.0, y: 6.8 },
  { id: 'sp_12', island: 'desierto_secano', x: 6.8, y: 9.6 },
  { id: 'sp_13', island: 'desierto_secano', x: 13.2, y: 9.6 },
  { id: 'sp_14', island: 'desierto_secano', x: 7.2, y: 12.8 },
  { id: 'sp_15', island: 'desierto_secano', x: 12.8, y: 12.8 },

  { id: 'sp_16', island: 'cordillera_cristal', x: 32.0, y: 7.2 },
  { id: 'sp_17', island: 'cordillera_cristal', x: 28.8, y: 9.6 },
  { id: 'sp_18', island: 'cordillera_cristal', x: 35.0, y: 10.8 },
  { id: 'sp_19', island: 'cordillera_cristal', x: 29.2, y: 12.6 },
  { id: 'sp_20', island: 'cordillera_cristal', x: 34.4, y: 6.4 },
];

export function getIslandById(id) {
  return ISLANDS.find((isl) => isl.id === id) || ISLANDS[0];
}

export function getIslandAt(x, z) {
  for (const isl of ISLANDS) {
    if (x >= isl.x && x <= isl.x + isl.width && z >= isl.y && z <= isl.y + isl.height) {
      return isl;
    }
  }
  return null;
}

export function isOnUnlockedBridge(x, z, craftedTools = []) {
  for (const br of BRIDGES) {
    if (br.requiredTool && !craftedTools.includes(br.requiredTool)) continue;
    const minX = Math.min(br.x1, br.x2) - 0.85;
    const maxX = Math.max(br.x1, br.x2) + 0.85;
    const minZ = Math.min(br.y1, br.y2) - 0.85;
    const maxZ = Math.max(br.y1, br.y2) + 0.85;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) return true;
  }
  return false;
}
