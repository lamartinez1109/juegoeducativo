/**
 * Escape seguro para evitar inyección HTML al construir vistas con DOM nativo.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Guardado y recuperación segura del progreso local (LocalStorage).
 * Incluye manejo de errores si el navegador escolar bloquea almacenamiento
 * y exportación/importación de copia de respaldo en JSON.
 */

export const SAVE_STORAGE_KEY = 'guardianes_oasis_save_v2';
export const SAVE_SCHEMA_VERSION = 2;

export function createDefaultInventory() {
  return {
    agua_deshielo: 0,
    cristal_solar: 0,
    roca_cordillerana: 0,
    semilla_nativa: 0,
  };
}

export function createDefaultSaveData(profile = null) {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt: null,
    profile: profile || {
      studentName: '',
      schoolRoom: '1° A · Escuela Mendocina',
      cycle: 1,
      grade: 1,
    },
    sparks: 0,
    inventory: createDefaultInventory(),
    craftedTools: [],
    collectedElementIds: [],
    collectedSparkIds: [],
    completedPortalIds: [],
    visitedIslands: ['oasis_esmeralda'],
    awardedRewardKeys: [],
    claimedQuestIds: [],
    unlockedAchievementIds: [],
    coopUsedOnce: false,
    npcTalkedIds: [],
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
  const base = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') return base;

  const profile = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const grade = [1, 2, 3, 4, 5, 6, 7].includes(Number(profile.grade))
    ? Number(profile.grade)
    : 1;
  const cycle = grade <= 3 ? 1 : grade <= 5 ? 2 : 3;

  const invRaw = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
  const uniqueStrings = (arr) =>
    Array.isArray(arr) ? Array.from(new Set(arr.filter((x) => typeof x === 'string'))) : [];

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : null,
    profile: {
      studentName: typeof profile.studentName === 'string' ? profile.studentName : '',
      schoolRoom:
        typeof profile.schoolRoom === 'string' && profile.schoolRoom.trim()
          ? profile.schoolRoom
          : '1° A · Escuela Mendocina',
      cycle,
      grade,
    },
    sparks: Math.max(0, Number(raw.sparks) || 0),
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
    claimedQuestIds: uniqueStrings(raw.claimedQuestIds),
    unlockedAchievementIds: uniqueStrings(raw.unlockedAchievementIds),
    coopUsedOnce: Boolean(raw.coopUsedOnce),
    npcTalkedIds: uniqueStrings(raw.npcTalkedIds),
    lastIslandId: typeof raw.lastIslandId === 'string' ? raw.lastIslandId : 'oasis_esmeralda',
  };
}

export function loadSavedGame() {
  if (!isStorageAvailable()) {
    return { data: createDefaultSaveData(), hasExisting: false, storageOk: false };
  }
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      // Compatibilidad: recuperar perfil previo si existe de la versión 1.0
      let legacyProfile = null;
      try {
        const legacy = localStorage.getItem('guardianes_oasis_profile_v1');
        if (legacy) legacyProfile = JSON.parse(legacy);
      } catch {
        legacyProfile = null;
      }
      return {
        data: createDefaultSaveData(legacyProfile),
        hasExisting: false,
        storageOk: true,
      };
    }
    const parsed = JSON.parse(raw);
    const data = sanitizeSaveData(parsed);
    const hasProgress =
      data.sparks > 0 ||
      data.collectedElementIds.length > 0 ||
      data.collectedSparkIds.length > 0 ||
      data.completedPortalIds.length > 0 ||
      data.craftedTools.length > 0;
    return { data, hasExisting: hasProgress, storageOk: true };
  } catch {
    return { data: createDefaultSaveData(), hasExisting: false, storageOk: true };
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
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function exportProgressBackupJson(saveData, events) {
  const payload = {
    app: 'Guardianes del Oasis Mágico',
    version: '1.1',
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
