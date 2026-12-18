/**
 * Sistema de Progresión del Guardián (5 niveles por esfuerzo integral) y
 * Recompensas Cosméticas (sin ventajas académicas).
 */

export const GUARDIAN_LEVELS = [
  {
    level: 1,
    title: 'Explorador del Oasis',
    minXp: 0,
    description: 'Comienza tu aventura por las islas flotantes de Mendoza.',
  },
  {
    level: 2,
    title: 'Guardián de la Naturaleza',
    minXp: 120,
    description: 'Completás tus primeros desafíos, descubrimientos y misiones.',
  },
  {
    level: 3,
    title: 'Alquimista del Saber',
    minXp: 280,
    description: 'Combinás elementos en la Varita y abrís nuevos caminos.',
  },
  {
    level: 4,
    title: 'Protector de las Cuatro Islas',
    minXp: 500,
    description: 'Avanzás en los cuatro territorios y ayudás a sus guardianes.',
  },
  {
    level: 5,
    title: 'Guardián del Oasis Mágico',
    minXp: 820,
    description: 'Recuperás el equilibrio y el Corazón del Oasis.',
  },
];

export const COSMETIC_ITEMS = [
  // Capas
  { id: 'cape_sky', slot: 'cape', name: 'Capa Celeste Andina', color: 0x38bdf8, css: '#38bdf8', unlockHint: 'Inicial', checkFn: () => true },
  { id: 'cape_emerald', slot: 'cape', name: 'Capa Verde Oasis', color: 0x10b981, css: '#10b981', unlockHint: 'Alcanzar Nivel 2', checkFn: (s, lv) => lv.level >= 2 },
  { id: 'cape_amber', slot: 'cape', name: 'Capa Sol de Mendoza', color: 0xf59e0b, css: '#f59e0b', unlockHint: 'Abrir 2 cofres secretos', checkFn: (s) => (s.openedChestIds?.length || 0) >= 2 },
  { id: 'cape_violet', slot: 'cape', name: 'Capa Cumbres Reales', color: 0x8b5cf6, css: '#8b5cf6', unlockHint: 'Alcanzar Nivel 4', checkFn: (s, lv) => lv.level >= 4 },

  // Varitas
  { id: 'wand_gold', slot: 'wand', name: 'Varita Chispa Dorada', color: 0xfbbf24, css: '#fbbf24', unlockHint: 'Inicial', checkFn: () => true },
  { id: 'wand_ice', slot: 'wand', name: 'Varita de Glaciar', color: 0x22d3ee, css: '#22d3ee', unlockHint: 'Crear 1 herramienta alquímica', checkFn: (s) => (s.craftedTools?.length || 0) >= 1 },
  { id: 'wand_rose', slot: 'wand', name: 'Varita Flor de Jarilla', color: 0xf43f5e, css: '#f43f5e', unlockHint: 'Visitar 3 islas', checkFn: (s) => (s.visitedIslands?.length || 0) >= 3 },
  { id: 'wand_aurora', slot: 'wand', name: 'Varita del Corazón', color: 0x34d399, css: '#34d399', unlockHint: 'Restaurar 2 santuarios', checkFn: (s) => (s.restoredSanctuaries?.length || 0) >= 2 },

  // Mascotas acompañantes (sin ventaja académica)
  { id: 'pet_none', slot: 'pet', name: 'Sin acompañante', color: 0x94a3b8, css: '#cbd5e1', unlockHint: 'Inicial', checkFn: () => true },
  { id: 'pet_spark', slot: 'pet', name: 'Lucero del Deshielo', color: 0x38bdf8, css: '#38bdf8', unlockHint: 'Completar 2 portales', checkFn: (s) => (s.completedPortalIds?.length || 0) >= 2 },
  { id: 'pet_condor', slot: 'pet', name: 'Espíritu del Cóndor', color: 0xfbbf24, css: '#fbbf24', unlockHint: 'Alcanzar Nivel 3', checkFn: (s, lv) => lv.level >= 3 },
  { id: 'pet_leaf', slot: 'pet', name: 'Brote de Algarrobo', color: 0x10b981, css: '#10b981', unlockHint: 'Abrir 3 cofres secretos', checkFn: (s) => (s.openedChestIds?.length || 0) >= 3 },
];

export function computeGuardianProgress(saveData, completedChallengesCount = 0) {
  const portals = saveData?.completedPortalIds?.length || 0;
  const elements = saveData?.collectedElementIds?.length || 0;
  const tools = saveData?.craftedTools?.length || 0;
  const islands = saveData?.visitedIslands?.length || 0;
  const npcs = saveData?.npcTalkedIds?.length || 0;
  const chests = saveData?.openedChestIds?.length || 0;
  const collection = saveData?.collectionItems?.length || 0;
  const sanctuaries = saveData?.restoredSanctuaries?.length || saveData?.restoredIslandIds?.length || 0;
  const coopBonus = saveData?.coopUsedOnce ? 45 : 0;
  const challenges = Math.max(0, Number(completedChallengesCount) || 0);

  // XP holística: no depende solo de chispas
  const xp =
    challenges * 35 +
    portals * 25 +
    tools * 45 +
    elements * 12 +
    islands * 40 +
    npcs * 20 +
    chests * 35 +
    collection * 10 +
    sanctuaries * 80 +
    coopBonus;

  let current = GUARDIAN_LEVELS[0];
  let next = GUARDIAN_LEVELS[1] || null;
  for (let i = 0; i < GUARDIAN_LEVELS.length; i++) {
    if (xp >= GUARDIAN_LEVELS[i].minXp) {
      current = GUARDIAN_LEVELS[i];
      next = GUARDIAN_LEVELS[i + 1] || null;
    }
  }

  const pctToNext = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return {
    level: current.level,
    title: current.title,
    description: current.description,
    xp,
    nextLevel: next,
    pctToNext,
  };
}

export function getUnlockedCosmeticIds(saveData, levelInfo) {
  const savedSet = new Set(Array.isArray(saveData?.unlockedCosmetics) ? saveData.unlockedCosmetics : []);
  for (const item of COSMETIC_ITEMS) {
    if (item.checkFn(saveData, levelInfo)) savedSet.add(item.id);
  }
  return Array.from(savedSet);
}

export function getEquippedCosmeticColors(equipped = {}) {
  const findColor = (id, fallback) => {
    const found = COSMETIC_ITEMS.find((c) => c.id === id);
    return found ? found.color : fallback;
  };
  const petItem = COSMETIC_ITEMS.find((c) => c.id === equipped.pet && c.id !== 'pet_none');
  return {
    capeHex: findColor(equipped.cape, 0x38bdf8),
    wandHex: findColor(equipped.wand, 0xfbbf24),
    petHex: petItem ? petItem.color : null,
  };
}
