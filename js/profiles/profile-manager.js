/**
 * Gestión de múltiples perfiles independientes para Chromebooks compartidas.
 * Separa índice general, partidas individuales y respaldo de migración v1.1 → v2.0.
 */

export const PROFILES_INDEX_KEY = 'guardianes_oasis_profiles_index_v3';
export const PROFILE_SAVE_PREFIX = 'guardianes_oasis_profile_save_v3_';
export const LEGACY_SAVE_KEY_V2 = 'guardianes_oasis_save_v2';
export const LEGACY_SAVE_BACKUP_KEY = 'guardianes_oasis_save_v2_backup';
export const LEGACY_PROFILE_KEY_V1 = 'guardianes_oasis_profile_v1';
export const GLOBAL_SETTINGS_KEY = 'guardianes_oasis_global_settings_v3';

export function generateProfileId() {
  return `prof_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadProfilesIndex() {
  try {
    const raw = localStorage.getItem(PROFILES_INDEX_KEY);
    if (!raw) return { activeProfileId: null, profiles: [] };
    const parsed = JSON.parse(raw);
    const profiles = Array.isArray(parsed.profiles)
      ? parsed.profiles.filter((p) => p && typeof p.id === 'string')
      : [];
    const activeProfileId =
      typeof parsed.activeProfileId === 'string' &&
      profiles.some((p) => p.id === parsed.activeProfileId)
        ? parsed.activeProfileId
        : profiles[0]?.id || null;
    return { activeProfileId, profiles };
  } catch {
    return { activeProfileId: null, profiles: [] };
  }
}

export function saveProfilesIndex(index) {
  try {
    const clean = {
      activeProfileId: index.activeProfileId || null,
      profiles: Array.isArray(index.profiles) ? index.profiles : [],
    };
    localStorage.setItem(PROFILES_INDEX_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function loadProfileSaveRaw(profileId) {
  if (!profileId) return null;
  try {
    const raw = localStorage.getItem(PROFILE_SAVE_PREFIX + profileId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfileSaveRaw(profileId, saveData) {
  if (!profileId) return false;
  try {
    localStorage.setItem(PROFILE_SAVE_PREFIX + profileId, JSON.stringify(saveData));
    return true;
  } catch {
    return false;
  }
}

export function deleteProfileSaveRaw(profileId) {
  if (!profileId) return;
  try {
    localStorage.removeItem(PROFILE_SAVE_PREFIX + profileId);
  } catch {
    // Ignore storage errors
  }
}

export function loadGlobalSettings() {
  try {
    const raw = localStorage.getItem(GLOBAL_SETTINGS_KEY);
    if (!raw) {
      return { ttsEnabled: false, touchMode: 'auto', highContrast: false };
    }
    const p = JSON.parse(raw);
    return {
      ttsEnabled: Boolean(p.ttsEnabled),
      touchMode: ['auto', 'on', 'off'].includes(p.touchMode) ? p.touchMode : 'auto',
      highContrast: Boolean(p.highContrast),
    };
  } catch {
    return { ttsEnabled: false, touchMode: 'auto', highContrast: false };
  }
}

export function saveGlobalSettings(settings) {
  try {
    localStorage.setItem(GLOBAL_SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function buildProfileSummary(saveData) {
  const grade = [1, 2, 3, 4, 5, 6, 7].includes(Number(saveData?.profile?.grade))
    ? Number(saveData.profile.grade)
    : 1;
  return {
    id: saveData.profileId,
    studentName: String(saveData?.profile?.studentName || '').trim() || 'Guardián Invitado',
    schoolRoom: String(saveData?.profile?.schoolRoom || '').trim() || `${grade}° A · Escuela Mendocina`,
    grade,
    cycle: grade <= 3 ? 1 : grade <= 5 ? 2 : 3,
    playerLevel: Math.max(1, Number(saveData?.playerLevel) || 1),
    sparks: Math.max(0, Number(saveData?.sparks) || 0),
    updatedAt: saveData?.savedAt || new Date().toISOString(),
  };
}

/**
 * Migra de forma segura una partida v1.1 (`guardianes_oasis_save_v2`) al esquema
 * multiperfil v2.0, preservando una copia de respaldo intacta antes de terminar.
 */
export function runLegacyMigrationIfNeeded(sanitizeFn, createDefaultFn) {
  const existing = loadProfilesIndex();
  if (existing.profiles.length > 0) {
    return { index: existing, migrated: false };
  }

  let legacyRaw = null;
  let legacyV1Profile = null;
  try {
    const rawV2 = localStorage.getItem(LEGACY_SAVE_KEY_V2);
    if (rawV2) {
      legacyRaw = JSON.parse(rawV2);
      // Guardar respaldo intacto sin borrar la clave original
      if (!localStorage.getItem(LEGACY_SAVE_BACKUP_KEY)) {
        localStorage.setItem(LEGACY_SAVE_BACKUP_KEY, rawV2);
      }
    } else {
      const rawV1 = localStorage.getItem(LEGACY_PROFILE_KEY_V1);
      if (rawV1) legacyV1Profile = JSON.parse(rawV1);
    }
  } catch {
    legacyRaw = null;
  }

  if (legacyRaw && typeof legacyRaw === 'object') {
    const profileId = generateProfileId();
    const migratedSave = sanitizeFn({
      ...legacyRaw,
      profileId,
      migratedFromSchema: legacyRaw.schemaVersion || 2,
    });
    const ok = saveProfileSaveRaw(profileId, migratedSave);
    if (ok) {
      const verify = loadProfileSaveRaw(profileId);
      if (verify && verify.profileId === profileId) {
        const nextIndex = {
          activeProfileId: profileId,
          profiles: [buildProfileSummary(migratedSave)],
        };
        saveProfilesIndex(nextIndex);
        return { index: nextIndex, migrated: true, migratedSave };
      }
    }
  }

  // No había partida v2 previa: crear perfil inicial limpio (con datos v1 si existen)
  const initialId = generateProfileId();
  const initialSave = createDefaultFn(legacyV1Profile, initialId);
  saveProfileSaveRaw(initialId, initialSave);
  const index = {
    activeProfileId: initialId,
    profiles: [buildProfileSummary(initialSave)],
  };
  saveProfilesIndex(index);
  return { index, migrated: false, migratedSave: initialSave };
}

export function createNewProfile(profilePatch, createDefaultFn) {
  const id = generateProfileId();
  const grade = [1, 2, 3, 4, 5, 6, 7].includes(Number(profilePatch?.grade))
    ? Number(profilePatch.grade)
    : 1;
  const saveData = createDefaultFn(
    {
      studentName: String(profilePatch?.studentName || '').trim() || 'Guardián Invitado',
      schoolRoom:
        String(profilePatch?.schoolRoom || '').trim() || `${grade}° A · Escuela Mendocina`,
      grade,
      cycle: grade <= 3 ? 1 : grade <= 5 ? 2 : 3,
    },
    id
  );
  saveProfileSaveRaw(id, saveData);
  const index = loadProfilesIndex();
  const nextIndex = {
    activeProfileId: id,
    profiles: [buildProfileSummary(saveData), ...index.profiles],
  };
  saveProfilesIndex(nextIndex);
  return { id, saveData, index: nextIndex };
}

export function syncProfileSummaryInIndex(saveData) {
  const index = loadProfilesIndex();
  if (!saveData?.profileId) return index;
  const summary = buildProfileSummary(saveData);
  const exists = index.profiles.some((p) => p.id === saveData.profileId);
  const profiles = exists
    ? index.profiles.map((p) => (p.id === saveData.profileId ? summary : p))
    : [summary, ...index.profiles];
  const nextIndex = {
    activeProfileId: saveData.profileId,
    profiles,
  };
  saveProfilesIndex(nextIndex);
  return nextIndex;
}

export function removeProfileById(profileId) {
  const index = loadProfilesIndex();
  const remaining = index.profiles.filter((p) => p.id !== profileId);
  deleteProfileSaveRaw(profileId);
  const nextActive =
    index.activeProfileId === profileId ? remaining[0]?.id || null : index.activeProfileId;
  const nextIndex = { activeProfileId: nextActive, profiles: remaining };
  saveProfilesIndex(nextIndex);
  return nextIndex;
}
