/**
 * Sistema de Misiones (principales y secundarias) y Logros de Guardianes 2.0.
 * Incluye Herbario del Secano (Abuela Rayén), Cofres Secretos y Álbum de Colección.
 * Todas las recompensas se otorgan una sola vez mediante `awardedRewardKeys`.
 */

export const QUEST_DEFINITIONS = [
  // Misiones Principales
  {
    id: 'q_main_collect_2',
    kind: 'main',
    npcName: 'Don Mateo',
    title: 'Reuní elementos del Oasis',
    description: 'Recolectá al menos 2 elementos mágicos (Agua, Cristal, Roca o Semilla) en Oasis Esmeralda.',
    target: 2,
    rewardSparks: 20,
    progressFn: (s) => s.collectedElementIds.length,
  },
  {
    id: 'q_main_first_craft',
    kind: 'main',
    npcName: 'Don Mateo',
    title: 'Tu primera creación alquímica',
    description: 'Combiná 2 elementos en la Varita Alquímica [E] para construir un bote, puente o faro.',
    target: 1,
    rewardSparks: 30,
    progressFn: (s) => s.craftedTools.length,
  },
  {
    id: 'q_main_first_portal',
    kind: 'main',
    npcName: 'Don Mateo',
    title: 'Activá tu primer Portal Curricular',
    description: 'Resolvé un desafío en cualquier portal brillante del archipiélago.',
    target: 1,
    rewardSparks: 25,
    progressFn: (s) => s.completedPortalIds.length,
  },
  {
    id: 'q_main_visit_2_islands',
    kind: 'main',
    npcName: 'Ing. Valentina',
    title: 'Cruzá hacia otra isla de Mendoza',
    description: 'Desbloqueá un puente mágico y explorá al menos 2 islas distintas.',
    target: 2,
    rewardSparks: 35,
    progressFn: (s) => s.visitedIslands.length,
  },
  {
    id: 'q_main_all_islands',
    kind: 'main',
    npcName: 'Kuntur',
    title: 'Guardián de las 4 Islas',
    description: 'Recorré Oasis Esmeralda, Diques Flotantes, Desierto del Secano y Cordillera de Cristal.',
    target: 4,
    rewardSparks: 60,
    progressFn: (s) => s.visitedIslands.length,
  },

  // Misiones Secundarias (incluye Herbario del Secano)
  {
    id: 'q_sec_herbario',
    kind: 'secondary',
    npcName: 'Abuela Rayén',
    title: 'Herbario del Secano',
    description: 'Ayudá a Abuela Rayén: conversá en el Secano y reuní 3 especies de flora nativa en tu álbum.',
    target: 3,
    rewardSparks: 45,
    progressFn: (s) => {
      const floraIds = ['col_alamo', 'col_jarilla', 'col_algarrobo', 'col_cactus'];
      const col = Array.isArray(s.collectionItems) ? s.collectionItems : [];
      return col.filter((id) => floraIds.includes(id)).length;
    },
  },
  {
    id: 'q_sec_chests_3',
    kind: 'secondary',
    npcName: 'Kuntur',
    title: 'Explorador de Cofres Secretos',
    description: 'Encontrá y abrí 3 cofres escondidos en las distintas islas flotantes.',
    target: 3,
    rewardSparks: 35,
    progressFn: (s) => (Array.isArray(s.openedChestIds) ? s.openedChestIds.length : 0),
  },
  {
    id: 'q_sec_sparks_5',
    kind: 'secondary',
    npcName: 'Don Mateo',
    title: 'Cazador de Chispas',
    description: 'Recolectá 5 estrellas de Chispas de Saber distribuidas en el mapa.',
    target: 5,
    rewardSparks: 20,
    progressFn: (s) => s.collectedSparkIds.length,
  },
  {
    id: 'q_sec_talk_npc',
    kind: 'secondary',
    npcName: 'Don Mateo',
    title: 'Escuchá a un Guardián local',
    description: 'Acercate a Don Mateo u otro referente de isla y conversá con [E].',
    target: 1,
    rewardSparks: 15,
    progressFn: (s) => s.npcTalkedIds.length,
  },
  {
    id: 'q_sec_coop',
    kind: 'secondary',
    npcName: 'Ing. Valentina',
    title: 'Trabajo con otros (Modo 2P)',
    description: 'Activá el modo cooperativo presionando ENTER para explorar en equipo.',
    target: 1,
    rewardSparks: 25,
    progressFn: (s) => (s.coopUsedOnce ? 1 : 0),
  },
  {
    id: 'q_sec_challenges_5',
    kind: 'secondary',
    npcName: 'Kuntur',
    title: 'Aprendiz Constante',
    description: 'Completá 5 consignas curriculares de tu grado (en portales o mazos por área).',
    target: 5,
    rewardSparks: 40,
    progressFn: (_s, ctx) => ctx.completedChallengesCount,
  },
];

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'ach_explorer_oasis',
    icon: '🧭',
    title: 'Explorador del Valle',
    description: 'Visitaste 2 islas flotantes de Mendoza.',
    conditionFn: (s) => s.visitedIslands.length >= 2,
  },
  {
    id: 'ach_archipelago_master',
    icon: '🏔️',
    title: 'Embajador de Mendoza',
    description: 'Conociste las 4 islas del archipiélago.',
    conditionFn: (s) => s.visitedIslands.length >= 4,
  },
  {
    id: 'ach_collector',
    icon: '💎',
    title: 'Recolector Andino',
    description: 'Juntaste 6 elementos mágicos del entorno.',
    conditionFn: (s) => s.collectedElementIds.length >= 6,
  },
  {
    id: 'ach_alchemist',
    icon: '🪄',
    title: 'Alquimista del Saber',
    description: 'Creaste 3 herramientas en la Varita Alquímica.',
    conditionFn: (s) => s.craftedTools.length >= 3,
  },
  {
    id: 'ach_chests',
    icon: '🧰',
    title: 'Buscador de Tesoros',
    description: 'Abriste 3 cofres secretos del Oasis.',
    conditionFn: (s) => (Array.isArray(s.openedChestIds) ? s.openedChestIds.length >= 3 : false),
  },
  {
    id: 'ach_album',
    icon: '📖',
    title: 'Curador Mendocino',
    description: 'Reuniste 8 piezas en Mi Colección Mágica.',
    conditionFn: (s) => (Array.isArray(s.collectionItems) ? s.collectionItems.length >= 8 : false),
  },
  {
    id: 'ach_scholar',
    icon: '📚',
    title: 'Estudiante Destacado',
    description: 'Completaste 10 consignas curriculares.',
    conditionFn: (_s, ctx) => ctx.completedChallengesCount >= 10,
  },
  {
    id: 'ach_teamwork',
    icon: '🤝',
    title: 'Equipo Cooperativo',
    description: 'Jugaste al menos una vez en modo 2P.',
    conditionFn: (s) => Boolean(s.coopUsedOnce),
  },
];

export function evaluateQuests(saveData, completedChallengesCount = 0) {
  const ctx = { completedChallengesCount };
  return QUEST_DEFINITIONS.map((q) => {
    const rawCurrent = q.progressFn(saveData, ctx);
    const current = Math.min(q.target, rawCurrent);
    const done = rawCurrent >= q.target;
    const claimed = (saveData.claimedQuestIds || []).includes(q.id);
    return {
      ...q,
      current,
      done,
      claimed,
      stateLabel: done ? 'Completada' : current > 0 ? 'En progreso' : 'Disponible',
      pct: Math.round((current / q.target) * 100),
    };
  });
}

export function evaluateAchievements(saveData, completedChallengesCount = 0) {
  const ctx = { completedChallengesCount };
  return ACHIEVEMENT_DEFINITIONS.map((ach) => ({
    ...ach,
    unlocked:
      (saveData.unlockedAchievementIds || []).includes(ach.id) || ach.conditionFn(saveData, ctx),
  }));
}

export function getActivePrimaryQuest(saveData, completedChallengesCount = 0) {
  const list = evaluateQuests(saveData, completedChallengesCount);
  return (
    list.find((q) => q.kind === 'main' && !q.done) ||
    list.find((q) => !q.done) ||
    list[list.length - 1]
  );
}
