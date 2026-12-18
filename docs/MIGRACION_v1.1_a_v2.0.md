# Migración de v1.1 a v2.0

## Cambios de esquema de guardado (`schemaVersion: 2 → 3`)

1. **Respaldo automático**: al iniciar por primera vez en 2.0, si existe `guardianes_oasis_save_v2`, se guarda una copia intacta en `guardianes_oasis_save_v2_backup` sin eliminar la clave original.
2. **Separación por perfiles**:
   - Índice general: `guardianes_oasis_profiles_index_v3`.
   - Partida por estudiante: `guardianes_oasis_profile_save_v3_<profileId>`.
   - Preferencias globales de accesibilidad: `guardianes_oasis_global_settings_v3`.
3. **Nuevos campos con valores por defecto seguros**:
   - `profileId`, `playerLevel`, `experiencePoints`
   - `unlockedCosmetics`, `equippedCosmetics`
   - `completedMissions`, `activeMissionId`
   - `openedChestIds`, `collectionItems`
   - `restoredSanctuaries`, `tutorialCompleted`, `accessibilitySettings`
4. **Eventos educativos (`guardianes_oasis_events_v1`)**: se mantienen los registros previos y los nuevos incorporan `profileId` y `activityType`, manteniendo compatibilidad total con la sincronización hacia Google Sheets y exportación CSV.

## Mejoras de estabilidad aplicadas

- **Balance de respuestas**: mezcla determinística por consigna que equilibra la respuesta correcta entre A, B y C sin alterar el banco base de 460 consignas.
- **Portales curriculares**: `resolvePortalChallenge` ahora respeta `areaHint` (con mapeo automático entre 1°, 2° y 3° Ciclo) e informa explícitamente cuando un área no tiene consignas en el grado elegido.
