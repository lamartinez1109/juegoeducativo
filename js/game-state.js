/**
 * Estado centralizado de la aplicación (sin React).
 * Maneja la prevención de recompensas duplicadas, misiones/logros,
 * sincronización con LocalStorage y notificaciones a la interfaz.
 */
import {
  getCycleForGrade,
  getEffectiveCurriculumBank,
} from './data/curriculum-bank.js';
import {
  clearSavedGame,
  createDefaultSaveData,
  loadSavedGame,
  persistSavedGame,
} from './game-save.js';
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

const initialLoad = loadSavedGame();

export const state = {
  screen: 'MENU', // 'MENU' | 'PLAYING' | 'TEACHER'
  save: initialLoad.data,
  hasExistingSave: initialLoad.hasExisting,
  storageOk: initialLoad.storageOk,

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
  activeModal: null, // 'alchemy' | 'areas' | 'quests' | 'challenge' | 'npc' | null
  activeChallengeData: null, // { portal, challenge }
  activeNpcIsland: null,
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
  const name = getStudentDisplayName();
  const grade = Number(state.save.profile.grade);
  return Array.from(
    new Set(
      state.events
        .filter((e) => e.studentName === name && Number(e.grade) === grade && e.completed)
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
    state.save.craftedTools.length > 0;
}

export function pushBanner(text) {
  state.bannerQueue.push({ id: Date.now() + Math.random(), text });
  emit('banner');
}

export function popOldestBanner() {
  state.bannerQueue.shift();
  emit('banner');
}

/**
 * Otorga una recompensa únicamente si su clave nunca fue otorgada antes.
 * Previene duplicación de chispas por re-clics, recargas o reintentos.
 */
export function grantUniqueReward(rewardKey, sparksAmount, label) {
  if (state.save.awardedRewardKeys.includes(rewardKey)) {
    return false;
  }
  state.save.awardedRewardKeys.push(rewardKey);
  state.save.sparks += Math.max(0, Number(sparksAmount) || 0);
  if (label) pushBanner(`${label} (+${sparksAmount} Chispas)`);
  return true;
}

/**
 * Evalúa automáticamente misiones y logros recién cumplidos y otorga
 * sus recompensas únicas sin duplicados.
 */
export function evaluateRewardsAndProgress() {
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  let changed = false;

  for (const q of evaluateQuests(state.save, doneCount)) {
    if (q.done && !state.save.claimedQuestIds.includes(q.id)) {
      state.save.claimedQuestIds.push(q.id);
      grantUniqueReward(`quest:${q.id}`, q.rewardSparks, `Misión lograda: ${q.title}`);
      changed = true;
    }
  }

  for (const ach of evaluateAchievements(state.save, doneCount)) {
    if (ach.unlocked && !state.save.unlockedAchievementIds.includes(ach.id)) {
      state.save.unlockedAchievementIds.push(ach.id);
      pushBanner(`Logro desbloqueado: ${ach.icon} ${ach.title}`);
      changed = true;
    }
  }

  if (changed) saveNow();
  return changed;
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

export function collectElementPickup(pickupId, elementId, elementName) {
  if (state.save.collectedElementIds.includes(pickupId)) return false;
  state.save.collectedElementIds.push(pickupId);
  state.save.inventory[elementId] = (state.save.inventory[elementId] || 0) + 1;
  state.toastMsg = `¡Recolectaste ${elementName}! Abrí la Varita [E] para combinar 2 elementos.`;
  evaluateRewardsAndProgress();
  saveNow();
  emit('hud');
  return true;
}

export function collectSparkPickup(sparkId) {
  if (state.save.collectedSparkIds.includes(sparkId)) return false;
  state.save.collectedSparkIds.push(sparkId);
  grantUniqueReward(`spark:${sparkId}`, 10, null);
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
    // Receta repetible de cuidado del Oasis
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
}) {
  const name = getStudentDisplayName();
  const grade = Number(state.save.profile.grade);
  const rewardKey = `challenge:${name}:${grade}:${challenge.id}`;
  const isFirstTime = !state.save.awardedRewardKeys.includes(rewardKey);
  const sparksEarned = isFirstTime ? Number(challenge.sparksReward || 20) : 0;

  if (isFirstTime) {
    state.save.awardedRewardKeys.push(rewardKey);
    state.save.sparks += sparksEarned;
  }
  if (portalId && !state.save.completedPortalIds.includes(portalId)) {
    state.save.completedPortalIds.push(portalId);
  }

  const record = {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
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
  emit('hud');

  return { record, isFirstTime, sparksEarned };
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
  clearSavedGame();
  state.save = createDefaultSaveData(keepProfile);
  state.currentIslandId = 'oasis_esmeralda';
  state.playerPos = { x: 10.0, z: 29.5, p2x: undefined, p2z: undefined, yaw: 0 };
  state.hasExistingSave = false;
  saveNow();
  emit('reset');
}

export function restoreFullBackup(saveData, events) {
  state.save = saveData;
  state.currentIslandId = saveData.lastIslandId || 'oasis_esmeralda';
  if (Array.isArray(events) && events.length > 0) {
    state.events = dedupeProgressEvents([...state.events, ...events]);
    saveProgressEvents(state.events);
  }
  saveNow();
  emit('restore');
}
