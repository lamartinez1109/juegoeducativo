/**
 * Guardado y recuperación segura del progreso local (LocalStorage) — Esquema 2.0.
 * Soporta múltiples perfiles independientes para Chromebooks compartidas y
 * migración controlada desde v1.1 (`schemaVersion: 2`) con copia de respaldo.
 */
import {
  buildProfileSummary,
  createNewProfile,
  generateProfileId,
  loadGlobalSettings,
  loadProfileSaveRaw,
  loadProfilesIndex,
  removeProfileById,
  runLegacyMigrationIfNeeded,
  saveGlobalSettings,
  saveProfileSaveRaw,
  saveProfilesIndex,
  syncProfileSummaryInIndex,
} from './profiles/profile-manager.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const SAVE_STORAGE_KEY = 'guardianes_oasis_save_v2';
export const SAVE_SCHEMA_VERSION = 3;

export function createDefaultInventory() {
  return {
    agua_deshielo: 0,
    cristal_solar: 0,
    roca_cordillerana: 0,
    semilla_nativa: 0,
  };
}

export function createDefaultSaveData(profile = null, profileId = null) {
  const grade = [1, 2, 3, 4, 5, 6, 7].includes(Number(profile?.grade))
    ? Number(profile.grade)
    : 1;
  const cycle = grade <= 3 ? 1 : grade <= 5 ? 2 : 3;
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    profileId: profileId || generateProfileId(),
    savedAt: null,
    profile: {
      studentName: typeof profile?.studentName === 'string' ? profile.studentName : '',
      schoolRoom:
        typeof profile?.schoolRoom === 'string' && profile.schoolRoom.trim()
          ? profile.schoolRoom
          : `${grade}° A · Escuela Mendocina`,
      cycle,
      grade,
    },
    sparks: 0,
    playerLevel: 1,
    experiencePoints: 0,
    inventory: createDefaultInventory(),
    craftedTools: [],
    collectedElementIds: [],
    collectedSparkIds: [],
    completedPortalIds: [],
    visitedIslands: ['oasis_esmeralda'],
    awardedRewardKeys: [],
    claimedQuestIds: [],
    completedMissions: [],
    activeMissionId: 'q_main_collect_2',
    unlockedAchievementIds: [],
    unlockedCosmetics: ['cape_sky', 'wand_gold', 'pet_none'],
    equippedCosmetics: { cape: 'cape_sky', wand: 'wand_gold', pet: 'pet_none' },
    openedChestIds: [],
    collectionItems: ['col_alamo'],
    restoredSanctuaries: [],
    restoredIslandIds: [],
    grandFinaleClaimed: false,
    coopUsedOnce: false,
    npcTalkedIds: [],
    tutorialCompleted: false,
    accessibilitySettings: {
      ttsEnabled: false,
      touchMode: 'auto',
      highContrast: false,
    },
    lastIslandId: 'oasis_esmeralda',
  };
}

export function isStorageAvailable() {
  try {
    const testKey = '__oasis_storage_test__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeSaveData(raw) {
  const fallbackId =
    raw && typeof raw.profileId === 'string' && raw.profileId.trim()
      ? raw.profileId.trim()
      : generateProfileId();
  const base = createDefaultSaveData(null, fallbackId);
  if (!raw || typeof raw !== 'object') return base;

  const profile = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const grade = [1, 2, 3, 4, 5, 6, 7].includes(Number(profile.grade))
    ? Number(profile.grade)
    : 1;
  const cycle = grade <= 3 ? 1 : grade <= 5 ? 2 : 3;

  const invRaw = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
  const uniqueStrings = (arr) =>
    Array.isArray(arr) ? Array.from(new Set(arr.filter((x) => typeof x === 'string'))) : [];

  const restoredIslandIds = uniqueStrings(raw.restoredIslandIds);
  const restoredSanctuaries = uniqueStrings(raw.restoredSanctuaries);
  const mergedSanctuaries = Array.from(new Set([...restoredIslandIds, ...restoredSanctuaries]));

  const claimedQuestIds = uniqueStrings(raw.claimedQuestIds);
  const completedMissions = uniqueStrings(raw.completedMissions);
  const mergedMissions = Array.from(new Set([...claimedQuestIds, ...completedMissions]));

  const accRaw =
    raw.accessibilitySettings && typeof raw.accessibilitySettings === 'object'
      ? raw.accessibilitySettings
      : {};
  const eqRaw =
    raw.equippedCosmetics && typeof raw.equippedCosmetics === 'object'
      ? raw.equippedCosmetics
      : {};
  const unlockedCosmetics = uniqueStrings([
    'cape_sky',
    'wand_gold',
    'pet_none',
    ...(Array.isArray(raw.unlockedCosmetics) ? raw.unlockedCosmetics : []),
  ]);
  const collectionItems = uniqueStrings([
    'col_alamo',
    ...(Array.isArray(raw.collectionItems) ? raw.collectionItems : []),
  ]);

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    profileId: fallbackId,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : null,
    profile: {
      studentName: typeof profile.studentName === 'string' ? profile.studentName : '',
      schoolRoom:
        typeof profile.schoolRoom === 'string' && profile.schoolRoom.trim()
          ? profile.schoolRoom
          : `${grade}° A · Escuela Mendocina`,
      cycle,
      grade,
    },
    sparks: Math.max(0, Number(raw.sparks) || 0),
    playerLevel: Math.min(5, Math.max(1, Number(raw.playerLevel) || 1)),
    experiencePoints: Math.max(0, Number(raw.experiencePoints) || 0),
    inventory: {
      agua_deshielo: Math.max(0, Number(invRaw.agua_deshielo) || 0),
      cristal_solar: Math.max(0, Number(invRaw.cristal_solar) || 0),
      roca_cordillerana: Math.max(0, Number(invRaw.roca_cordillerana) || 0),
      semilla_nativa: Math.max(0, Number(invRaw.semilla_nativa) || 0),
    },
    craftedTools: uniqueStrings(raw.craftedTools),
    collectedElementIds: uniqueStrings(raw.collectedElementIds),
    collectedSparkIds: uniqueStrings(raw.collectedSparkIds),
    completedPortalIds: uniqueStrings(raw.completedPortalIds),
    visitedIslands: uniqueStrings(raw.visitedIslands).length
      ? uniqueStrings(raw.visitedIslands)
      : ['oasis_esmeralda'],
    awardedRewardKeys: uniqueStrings(raw.awardedRewardKeys),
    claimedQuestIds: mergedMissions,
    completedMissions: mergedMissions,
    activeMissionId:
      typeof raw.activeMissionId === 'string' ? raw.activeMissionId : 'q_main_collect_2',
    unlockedAchievementIds: uniqueStrings(raw.unlockedAchievementIds),
    unlockedCosmetics,
    equippedCosmetics: {
      cape:
        typeof eqRaw.cape === 'string' && unlockedCosmetics.includes(eqRaw.cape)
          ? eqRaw.cape
          : 'cape_sky',
      wand:
        typeof eqRaw.wand === 'string' && unlockedCosmetics.includes(eqRaw.wand)
          ? eqRaw.wand
          : 'wand_gold',
      pet:
        typeof eqRaw.pet === 'string' && unlockedCosmetics.includes(eqRaw.pet)
          ? eqRaw.pet
          : 'pet_none',
    },
    openedChestIds: uniqueStrings(raw.openedChestIds),
    collectionItems,
    restoredSanctuaries: mergedSanctuaries,
    restoredIslandIds: mergedSanctuaries,
    grandFinaleClaimed: Boolean(raw.grandFinaleClaimed),
    coopUsedOnce: Boolean(raw.coopUsedOnce),
    npcTalkedIds: uniqueStrings(raw.npcTalkedIds),
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    accessibilitySettings: {
      ttsEnabled: Boolean(accRaw.ttsEnabled),
      touchMode: ['auto', 'on', 'off'].includes(accRaw.touchMode) ? accRaw.touchMode : 'auto',
      highContrast: Boolean(accRaw.highContrast),
    },
    lastIslandId: typeof raw.lastIslandId === 'string' ? raw.lastIslandId : 'oasis_esmeralda',
  };
}

export function hasAdventureProgress(data) {
  if (!data) return false;
  return (
    data.sparks > 0 ||
    data.collectedElementIds.length > 0 ||
    data.collectedSparkIds.length > 0 ||
    data.completedPortalIds.length > 0 ||
    data.craftedTools.length > 0 ||
    data.openedChestIds.length > 0
  );
}

export function loadSavedGame() {
  if (!isStorageAvailable()) {
    const data = createDefaultSaveData();
    return {
      data,
      hasExisting: false,
      storageOk: false,
      profiles: [buildProfileSummary(data)],
      migrated: false,
      globalSettings: { ttsEnabled: false, touchMode: 'auto', highContrast: false },
    };
  }

  try {
    const { index, migrated, migratedSave } = runLegacyMigrationIfNeeded(
      sanitizeSaveData,
      createDefaultSaveData
    );
    const activeId = index.activeProfileId || index.profiles[0]?.id;
    const raw = migratedSave || loadProfileSaveRaw(activeId);
    const data = raw ? sanitizeSaveData(raw) : createDefaultSaveData(null, activeId);
    if (!raw && activeId) {
      saveProfileSaveRaw(activeId, data);
    }
    return {
      data,
      hasExisting: hasAdventureProgress(data),
      storageOk: true,
      profiles: loadProfilesIndex().profiles,
      migrated,
      globalSettings: loadGlobalSettings(),
    };
  } catch {
    const data = createDefaultSaveData();
    return {
      data,
      hasExisting: false,
      storageOk: true,
      profiles: [buildProfileSummary(data)],
      migrated: false,
      globalSettings: loadGlobalSettings(),
    };
  }
}

export function persistSavedGame(saveData) {
  if (!isStorageAvailable()) return false;
  try {
    const payload = {
      ...saveData,
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
    };
    const ok = saveProfileSaveRaw(payload.profileId, payload);
    if (ok) syncProfileSummaryInIndex(payload);
    return ok;
  } catch {
    return false;
  }
}

export function clearSavedGame(profileId = null) {
  if (profileId) {
    try {
      const next = createDefaultSaveData(null, profileId);
      saveProfileSaveRaw(profileId, next);
      syncProfileSummaryInIndex(next);
    } catch {
      // Ignore
    }
    return;
  }
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function switchActiveProfile(profileId) {
  const index = loadProfilesIndex();
  if (!index.profiles.some((p) => p.id === profileId)) return null;
  const raw = loadProfileSaveRaw(profileId);
  const data = raw ? sanitizeSaveData({ ...raw, profileId }) : createDefaultSaveData(null, profileId);
  saveProfilesIndex({ ...index, activeProfileId: profileId });
  return { data, profiles: loadProfilesIndex().profiles, hasExisting: hasAdventureProgress(data) };
}

export function addStudentProfile(profilePatch) {
  const created = createNewProfile(profilePatch, createDefaultSaveData);
  return {
    data: created.saveData,
    profiles: created.index.profiles,
    hasExisting: false,
  };
}

export function deleteStudentProfile(profileId) {
  let index = removeProfileById(profileId);
  if (index.profiles.length === 0) {
    const fresh = createNewProfile({ grade: 1, studentName: '' }, createDefaultSaveData);
    return {
      data: fresh.saveData,
      profiles: fresh.index.profiles,
      hasExisting: false,
    };
  }
  const nextId = index.activeProfileId || index.profiles[0].id;
  const raw = loadProfileSaveRaw(nextId);
  const data = raw ? sanitizeSaveData({ ...raw, profileId: nextId }) : createDefaultSaveData(null, nextId);
  return {
    data,
    profiles: index.profiles,
    hasExisting: hasAdventureProgress(data),
  };
}

export function persistGlobalSettings(settings) {
  return saveGlobalSettings(settings);
}

export function exportProgressBackupJson(saveData, events) {
  const payload = {
    app: 'Guardianes del Oasis Mágico',
    version: '2.0',
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    saveData,
    events: Array.isArray(events) ? events : [],
  };
  return JSON.stringify(payload, null, 2);
}

export function parseProgressBackupJson(text) {
  const parsed = JSON.parse(String(text || '{}'));
  if (!parsed || typeof parsed !== 'object' || !parsed.saveData) {
    throw new Error('Formato de respaldo no válido.');
  }
  return {
    saveData: sanitizeSaveData(parsed.saveData),
    events: Array.isArray(parsed.events) ? parsed.events : [],
  };
}
