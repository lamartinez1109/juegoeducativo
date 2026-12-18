/**
 * Estado centralizado de la aplicación — Guardianes del Oasis Mágico 2.0.
 * Maneja perfiles independientes, progresión holística, cofres secretos,
 * colección mágica, cosméticos, tutorial, accesibilidad y eventos de dominio.
 */
import { applyAccessibilityBodyClasses } from './accessibility/accessibility-settings.js';
import { evaluateCollectionUnlocks } from './collectibles/collection-manager.js';
import {
  getCycleForGrade,
  getEffectiveCurriculumBank,
} from './data/curriculum-bank.js';
import {
  addStudentProfile,
  clearSavedGame,
  createDefaultSaveData,
  deleteStudentProfile,
  loadSavedGame,
  persistGlobalSettings,
  persistSavedGame,
  switchActiveProfile,
} from './game-save.js';
import {
  computeGuardianProgress,
  getUnlockedCosmeticIds,
} from './progression.js';
import { evaluateAchievements, evaluateQuests } from './quests.js';
import {
  dedupeProgressEvents,
  getSavedAppsScriptUrl,
  loadCurriculumCustomization,
  loadProgressEvents,
  saveCurriculumCustomization,
  saveProgressEvents,
  setSavedAppsScriptUrl,
} from './sheets-sync.js';
import {
  ISLAND_CHAPTERS,
  getIslandRestorationLevel,
  getWorldRestorationStats,
} from './story.js';
import { ELEMENTS, PORTAL_NODES } from './world-config.js';

const initialLoad = loadSavedGame();
const initialGlobal = initialLoad.globalSettings || {
  ttsEnabled: false,
  touchMode: 'auto',
  highContrast: false,
};
applyAccessibilityBodyClasses(initialGlobal);

export const state = {
  screen: 'MENU', // 'MENU' | 'PLAYING' | 'TEACHER'
  save: initialLoad.data,
  profiles: initialLoad.profiles || [],
  migratedNotice: Boolean(initialLoad.migrated),
  hasExistingSave: initialLoad.hasExisting,
  storageOk: initialLoad.storageOk,
  globalSettings: initialGlobal,

  events: loadProgressEvents(),
  scriptUrl: getSavedAppsScriptUrl(),
  customization: loadCurriculumCustomization(),

  // Estado temporal de la sesión 3D
  coopActive: false,
  cameraOverview: false,
  muted: false,
  dockCollapsed: false,
  minimapCollapsed: false,
  currentIslandId: initialLoad.data.lastIslandId || 'oasis_esmeralda',
  playerPos: { x: 10.0, z: 29.5, p2x: undefined, p2z: undefined, yaw: 0 },
  nearbyPortalLabel: null,
  toastMsg: 'Explorá en 3D el Oasis Esmeralda, juntá elementos y acercate a un portal ★ [E]',
  bannerQueue: [],
  activeModal: null, // 'alchemy' | 'areas' | 'quests' | 'challenge' | 'npc' | 'finale' | 'collection' | 'missing_area' | null
  activeChallengeData: null,
  activeNpcIsland: null,
  missingAreaInfo: null,
  sessionChallengesDone: 0,
  lastRestorationEvent: null,

  // Tutorial interactivo
  tutorialActive: false,
  tutorialStepIdx: 0,
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(reason = 'state') {
  for (const fn of listeners) fn(reason, state);
}

export function getActiveBank() {
  return getEffectiveCurriculumBank(state.customization);
}

export function getStudentDisplayName() {
  return state.save.profile.studentName.trim() || 'Guardián Invitado';
}

export function getCompletedChallengeIdsForActiveStudent() {
  const pid = state.save.profileId;
  const name = getStudentDisplayName();
  const grade = Number(state.save.profile.grade);
  return Array.from(
    new Set(
      state.events
        .filter((e) => {
          if (!e.completed || Number(e.grade) !== grade) return false;
          if (e.profileId) return e.profileId === pid;
          return e.studentName === name;
        })
        .map((e) => e.challengeId)
    )
  );
}

export function saveNow() {
  state.storageOk = persistSavedGame(state.save);
  state.hasExistingSave =
    state.save.sparks > 0 ||
    state.save.collectedElementIds.length > 0 ||
    state.save.collectedSparkIds.length > 0 ||
    state.save.completedPortalIds.length > 0 ||
    state.save.craftedTools.length > 0 ||
    state.save.openedChestIds.length > 0;
}

export function pushBanner(text) {
  state.bannerQueue.push({ id: Date.now() + Math.random(), text });
  emit('banner');
}

export function popOldestBanner() {
  state.bannerQueue.shift();
  emit('banner');
}

export function grantUniqueReward(rewardKey, sparksAmount, label) {
  if (state.save.awardedRewardKeys.includes(rewardKey)) {
    return false;
  }
  state.save.awardedRewardKeys.push(rewardKey);
  state.save.sparks += Math.max(0, Number(sparksAmount) || 0);
  if (label) pushBanner(`${label} (+${sparksAmount} Chispas)`);
  return true;
}

export function evaluateRewardsAndProgress() {
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  let changed = false;

  // 1. Colección Mágica
  const nextCol = evaluateCollectionUnlocks(state.save, doneCount);
  if (nextCol.length > (state.save.collectionItems?.length || 0)) {
    state.save.collectionItems = nextCol;
    changed = true;
  }

  // 2. Misiones
  const evaluatedQuests = evaluateQuests(state.save, doneCount);
  for (const q of evaluatedQuests) {
    if (q.done && !state.save.claimedQuestIds.includes(q.id)) {
      state.save.claimedQuestIds.push(q.id);
      if (!state.save.completedMissions.includes(q.id)) {
        state.save.completedMissions.push(q.id);
      }
      grantUniqueReward(`quest:${q.id}`, q.rewardSparks, `Misión lograda: ${q.title}`);
      changed = true;
    }
  }
  const activeQ =
    evaluatedQuests.find((q) => q.kind === 'main' && !q.done) ||
    evaluatedQuests.find((q) => !q.done) ||
    evaluatedQuests[evaluatedQuests.length - 1];
  if (activeQ && state.save.activeMissionId !== activeQ.id) {
    state.save.activeMissionId = activeQ.id;
    changed = true;
  }

  // 3. Logros
  for (const ach of evaluateAchievements(state.save, doneCount)) {
    if (ach.unlocked && !state.save.unlockedAchievementIds.includes(ach.id)) {
      state.save.unlockedAchievementIds.push(ach.id);
      pushBanner(`Logro desbloqueado: ${ach.icon} ${ach.title}`);
      changed = true;
    }
  }

  // 4. Nivel del Guardián y cosméticos
  const prevLevel = Number(state.save.playerLevel) || 1;
  const lvInfo = computeGuardianProgress(state.save, doneCount);
  if (state.save.experiencePoints !== lvInfo.xp || state.save.playerLevel !== lvInfo.level) {
    state.save.experiencePoints = lvInfo.xp;
    state.save.playerLevel = lvInfo.level;
    changed = true;
    if (lvInfo.level > prevLevel) {
      pushBanner(`¡Subiste a Nivel ${lvInfo.level}: ${lvInfo.title}!`);
    }
  }

  const nextCosmetics = getUnlockedCosmeticIds(state.save, lvInfo);
  if (nextCosmetics.length > (state.save.unlockedCosmetics?.length || 0)) {
    state.save.unlockedCosmetics = nextCosmetics;
    changed = true;
  }

  if (changed) saveNow();
  return changed;
}

/* ==== Perfiles múltiples ==== */
export function selectProfile(profileId) {
  const res = switchActiveProfile(profileId);
  if (!res) return false;
  state.save = res.data;
  state.profiles = res.profiles;
  state.hasExistingSave = res.hasExisting;
  state.currentIslandId = res.data.lastIslandId || 'oasis_esmeralda';
  state.sessionChallengesDone = 0;
  emit('profile');
  return true;
}

export function createProfile(patch) {
  const res = addStudentProfile(patch);
  state.save = res.data;
  state.profiles = res.profiles;
  state.hasExistingSave = false;
  state.currentIslandId = 'oasis_esmeralda';
  state.sessionChallengesDone = 0;
  emit('profile');
  return res.data;
}

export function removeProfile(profileId) {
  const res = deleteStudentProfile(profileId);
  state.save = res.data;
  state.profiles = res.profiles;
  state.hasExistingSave = res.hasExisting;
  state.currentIslandId = res.data.lastIslandId || 'oasis_esmeralda';
  state.sessionChallengesDone = 0;
  emit('profile');
}

export function updateProfile(patch) {
  const nextGrade =
    patch.grade !== undefined ? Number(patch.grade) : Number(state.save.profile.grade);
  const safeGrade = [1, 2, 3, 4, 5, 6, 7].includes(nextGrade) ? nextGrade : 1;
  state.save.profile = {
    ...state.save.profile,
    ...patch,
    grade: safeGrade,
    cycle: getCycleForGrade(safeGrade),
  };
  saveNow();
  emit('profile');
}

export function updateAccessibilitySettings(patch) {
  state.globalSettings = {
    ...state.globalSettings,
    ...patch,
  };
  state.save.accessibilitySettings = { ...state.globalSettings };
  persistGlobalSettings(state.globalSettings);
  applyAccessibilityBodyClasses(state.globalSettings);
  saveNow();
  emit('hud');
}

export function equipCosmetic(slot, cosmeticId) {
  if (!['cape', 'wand', 'pet'].includes(slot)) return false;
  if (!state.save.unlockedCosmetics.includes(cosmeticId)) return false;
  state.save.equippedCosmetics = {
    ...state.save.equippedCosmetics,
    [slot]: cosmeticId,
  };
  saveNow();
  emit('cosmetics');
  emit('hud');
  return true;
}

/* ==== Tutorial interactivo ==== */
export function startInteractiveTutorial(force = false) {
  if (!force && state.save.tutorialCompleted) {
    state.tutorialActive = false;
    return;
  }
  state.tutorialActive = true;
  state.tutorialStepIdx = 0;
  emit('tutorial');
}

export function advanceTutorialIfKind(kind) {
  if (!state.tutorialActive) return;
  const order = ['manual', 'move', 'jump', 'collect', 'portal_or_npc', 'wand'];
  if (order[state.tutorialStepIdx] === kind) {
    state.tutorialStepIdx += 1;
    if (state.tutorialStepIdx >= order.length) {
      completeTutorial();
    } else {
      emit('tutorial');
    }
  }
}

export function completeTutorial() {
  state.tutorialActive = false;
  state.tutorialStepIdx = 0;
  if (!state.save.tutorialCompleted) {
    state.save.tutorialCompleted = true;
    grantUniqueReward('tutorial:done', 15, '¡Tutorial completado!');
    saveNow();
  }
  emit('tutorial');
  emit('hud');
}

/* ==== Interacciones del mundo ==== */
export function collectElementPickup(pickupId, elementId, elementName) {
  if (state.save.collectedElementIds.includes(pickupId)) return false;
  state.save.collectedElementIds.push(pickupId);
  state.save.inventory[elementId] = (state.save.inventory[elementId] || 0) + 1;
  state.toastMsg = `¡Recolectaste ${elementName}! Abrí la Varita [E] para combinar 2 elementos.`;
  advanceTutorialIfKind('collect');
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
  return true;
}

export function collectSparkPickup(sparkId) {
  if (state.save.collectedSparkIds.includes(sparkId)) return false;
  state.save.collectedSparkIds.push(sparkId);
  grantUniqueReward(`spark:${sparkId}`, 10, null);
  advanceTutorialIfKind('collect');
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
  return true;
}

export function openSecretChest(chest) {
  if (!chest || state.save.openedChestIds.includes(chest.id)) return false;
  state.save.openedChestIds.push(chest.id);
  grantUniqueReward(`chest:${chest.id}`, chest.sparksReward || 25, `¡${chest.label}!`);
  if (chest.elementReward && ELEMENTS[chest.elementReward]) {
    state.save.inventory[chest.elementReward] =
      (state.save.inventory[chest.elementReward] || 0) + 1;
  }
  if (chest.collectionUnlock && !state.save.collectionItems.includes(chest.collectionUnlock)) {
    state.save.collectionItems.push(chest.collectionUnlock);
  }
  state.toastMsg = `¡Abriste ${chest.label}! Recibiste +${chest.sparksReward} Chispas y un tesoro del Oasis.`;
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
  return true;
}

export function markIslandVisited(islandId, islandName, islandSubtitle) {
  state.currentIslandId = islandId;
  state.save.lastIslandId = islandId;
  if (!state.save.visitedIslands.includes(islandId)) {
    state.save.visitedIslands.push(islandId);
    grantUniqueReward(`island:${islandId}`, 15, `Nueva isla descubierta: ${islandName}`);
  }
  state.toastMsg = `Llegaste a ${islandName}: ${islandSubtitle}.`;
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
}

export function markNpcTalked(islandId) {
  if (!state.save.npcTalkedIds.includes(islandId)) {
    state.save.npcTalkedIds.push(islandId);
    evaluateRewardsAndProgress();
    saveNow();
  }
  advanceTutorialIfKind('portal_or_npc');
}

export function setCoopActive(active) {
  state.coopActive = Boolean(active);
  if (state.coopActive && !state.save.coopUsedOnce) {
    state.save.coopUsedOnce = true;
    evaluateRewardsAndProgress();
    saveNow();
  }
  emit('hud');
}

export function craftToolRecipe(recipe) {
  const [a, b] = recipe.ingredients;
  if ((state.save.inventory[a] || 0) <= 0 || (state.save.inventory[b] || 0) <= 0) {
    return false;
  }
  state.save.inventory[a] = Math.max(0, state.save.inventory[a] - 1);
  state.save.inventory[b] = Math.max(0, state.save.inventory[b] - 1);

  if (!state.save.craftedTools.includes(recipe.id)) {
    state.save.craftedTools.push(recipe.id);
    grantUniqueReward(`craft:${recipe.id}`, recipe.rewardSparks || 15, `Creación: ${recipe.name}`);
  } else if (recipe.id === 'vergel_protector') {
    state.save.sparks += 15;
    pushBanner('¡El Vergel florece de nuevo! (+15 Chispas)');
  }

  state.toastMsg = recipe.effectText;
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
  return true;
}

export function recordChallengeCompletion({
  challenge,
  portalId,
  attempts,
  hintsAuto,
  hintsRequested,
  activityType = 'multiple_choice',
}) {
  const name = getStudentDisplayName();
  const grade = Number(state.save.profile.grade);
  const pid = state.save.profileId;
  const rewardKey = `challenge:${pid}:${grade}:${challenge.id}`;
  const isFirstTime = !state.save.awardedRewardKeys.includes(rewardKey);
  const sparksEarned = isFirstTime ? Number(challenge.sparksReward || 20) : 0;

  if (isFirstTime) {
    state.save.awardedRewardKeys.push(rewardKey);
    state.save.sparks += sparksEarned;
  }
  if (portalId && !state.save.completedPortalIds.includes(portalId)) {
    state.save.completedPortalIds.push(portalId);
  }
  state.sessionChallengesDone += 1;

  const targetIslandId = portalId
    ? PORTAL_NODES.find((p) => p.id === portalId)?.island || challenge.island
    : challenge.island;
  const newIslandLevel = getIslandRestorationLevel(
    targetIslandId,
    state.save.completedPortalIds,
    PORTAL_NODES
  );
  let islandRestoredNow = false;
  if (newIslandLevel >= 3 && !state.save.restoredIslandIds.includes(targetIslandId)) {
    state.save.restoredIslandIds.push(targetIslandId);
    if (!state.save.restoredSanctuaries.includes(targetIslandId)) {
      state.save.restoredSanctuaries.push(targetIslandId);
    }
    islandRestoredNow = true;
    const chap = ISLAND_CHAPTERS[targetIslandId];
    if (chap) {
      grantUniqueReward(
        `seal:${targetIslandId}`,
        chap.sealRewardSparks,
        `${chap.restorationSeal}`
      );
    }
  }

  const worldStats = getWorldRestorationStats(state.save.completedPortalIds, PORTAL_NODES);
  let allRestoredNow = false;
  if (worldStats.allRestored && !state.save.grandFinaleClaimed) {
    state.save.grandFinaleClaimed = true;
    allRestoredNow = true;
    grantUniqueReward(
      'finale:oasis_restored',
      100,
      '¡Gran Final! Corazón del Oasis restaurado'
    );
  }

  state.lastRestorationEvent = {
    islandId: targetIslandId,
    newIslandLevel,
    islandRestoredNow,
    allRestoredNow,
    ts: Date.now(),
  };

  const record = {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    profileId: pid,
    timestamp: new Date().toISOString(),
    studentName: name,
    schoolRoom: state.save.profile.schoolRoom.trim() || 'Sin sección',
    cycle: state.save.profile.cycle,
    grade,
    island: challenge.island,
    area: challenge.area,
    capacity: challenge.capacity,
    axis: challenge.axis,
    challengeId: challenge.id,
    challengeTitle: challenge.title,
    activityType,
    completed: true,
    attempts: Math.max(1, Number(attempts) || 1),
    hintsAuto: Math.max(0, Number(hintsAuto) || 0),
    hintsRequested: Math.max(0, Number(hintsRequested) || 0),
    hintsUsed: Math.max(0, (Number(hintsAuto) || 0) + (Number(hintsRequested) || 0)),
    sparksEarned,
    coopMode: state.coopActive,
    syncedToSheet: false,
  };

  state.events = dedupeProgressEvents([...state.events, record]);
  saveProgressEvents(state.events);
  evaluateRewardsAndProgress();
  saveNow();
  emit('restoration');
  emit('hud');

  return {
    record,
    isFirstTime,
    sparksEarned,
    islandRestoredNow,
    allRestoredNow,
    restoredIslandId: targetIslandId,
    newIslandLevel,
  };
}

export function markEventsSynced(ids) {
  const idSet = new Set(ids);
  state.events = state.events.map((ev) =>
    idSet.has(ev.id) ? { ...ev, syncedToSheet: true } : ev
  );
  saveProgressEvents(state.events);
  emit('teacher');
}

export function mergeRemoteEvents(remote) {
  state.events = dedupeProgressEvents([...state.events, ...remote]);
  saveProgressEvents(state.events);
  emit('teacher');
}

export function clearLocalEvents() {
  state.events = [];
  saveProgressEvents([]);
  emit('teacher');
}

export function updateScriptUrl(url) {
  state.scriptUrl = String(url || '').trim();
  setSavedAppsScriptUrl(state.scriptUrl);
  emit('teacher');
}

export function saveChallengeCustomization(challenge, isNew) {
  const prev = state.customization;
  if (isNew) {
    state.customization = { ...prev, added: [challenge, ...prev.added] };
  } else if (prev.added.some((item) => item.id === challenge.id)) {
    state.customization = {
      ...prev,
      added: prev.added.map((item) => (item.id === challenge.id ? challenge : item)),
    };
  } else {
    state.customization = {
      ...prev,
      updated: { ...prev.updated, [challenge.id]: challenge },
    };
  }
  saveCurriculumCustomization(state.customization);
  emit('bank');
}

export function deleteChallengeCustomization(challengeId) {
  const prev = state.customization;
  if (prev.added.some((item) => item.id === challengeId)) {
    state.customization = {
      ...prev,
      added: prev.added.filter((item) => item.id !== challengeId),
    };
  } else {
    const updated = { ...prev.updated };
    delete updated[challengeId];
    const deletedIds = prev.deletedIds.includes(challengeId)
      ? prev.deletedIds
      : [...prev.deletedIds, challengeId];
    state.customization = { ...prev, updated, deletedIds };
  }
  saveCurriculumCustomization(state.customization);
  emit('bank');
}

export function importCustomization(next) {
  state.customization = next;
  saveCurriculumCustomization(next);
  emit('bank');
}

export function resetCustomization() {
  state.customization = { added: [], updated: {}, deletedIds: [] };
  saveCurriculumCustomization(state.customization);
  emit('bank');
}

export function resetAdventureProgress() {
  const keepProfile = { ...state.save.profile };
  const keepId = state.save.profileId;
  clearSavedGame(keepId);
  state.save = createDefaultSaveData(keepProfile, keepId);
  state.currentIslandId = 'oasis_esmeralda';
  state.playerPos = { x: 10.0, z: 29.5, p2x: undefined, p2z: undefined, yaw: 0 };
  state.hasExistingSave = false;
  saveNow();
  emit('reset');
}

export function restoreFullBackup(saveData, events) {
  state.save = { ...saveData, profileId: state.save.profileId || saveData.profileId };
  state.currentIslandId = saveData.lastIslandId || 'oasis_esmeralda';
  if (Array.isArray(events) && events.length > 0) {
    state.events = dedupeProgressEvents([...state.events, ...events]);
    saveProgressEvents(state.events);
  }
  saveNow();
  emit('restore');
}
