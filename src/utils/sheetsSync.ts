import {
  CurriculumCustomization,
  FundamentalCapacity,
  FUNDAMENTAL_CAPACITIES,
  ProgressEventRecord,
} from '../types/game';

const STORAGE_EVENTS_KEY = 'guardianes_oasis_events_v1';
const STORAGE_URL_KEY = 'guardianes_oasis_sheets_url_v1';
const STORAGE_PROFILE_KEY = 'guardianes_oasis_profile_v1';
const STORAGE_CUSTOM_BANK_KEY = 'guardianes_oasis_custom_bank_v1';

export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwTnOhqgr6nZY2WEnQ1tVOm4FgoedcsNHrNOj9EUleaNnnCDfGosBsxk2_Pe0TyDChW/exec';

export function loadProgressEvents(): ProgressEventRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProgressEvents(events: ProgressEventRecord[]): void {
  try {
    localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function getSavedAppsScriptUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_URL_KEY);
    return saved && saved.trim() ? saved.trim() : DEFAULT_APPS_SCRIPT_URL;
  } catch {
    return DEFAULT_APPS_SCRIPT_URL;
  }
}

export function setSavedAppsScriptUrl(url: string): void {
  try {
    const trimmed = url.trim();
    localStorage.setItem(STORAGE_URL_KEY, trimmed || DEFAULT_APPS_SCRIPT_URL);
  } catch {
    // Ignore
  }
}

export function loadSavedProfile<T>(fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function saveProfile<T>(profile: T): void {
  try {
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function loadCurriculumCustomization(): CurriculumCustomization {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_BANK_KEY);
    if (!raw) return { added: [], updated: {}, deletedIds: [] };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed.added) ? parsed.added : [],
      updated: parsed.updated && typeof parsed.updated === 'object' ? parsed.updated : {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return { added: [], updated: {}, deletedIds: [] };
  }
}

export function saveCurriculumCustomization(custom: CurriculumCustomization): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_BANK_KEY, JSON.stringify(custom));
  } catch {
    // Ignore
  }
}

export function computeCapacityStats(events: ProgressEventRecord[], studentName?: string) {
  const filtered = studentName
    ? events.filter((e) => e.studentName === studentName && e.completed)
    : events.filter((e) => e.completed);

  const counts: Record<FundamentalCapacity, number> = {
    'Comunicación': 0,
    'Pensamiento Crítico': 0,
    'Resolución de Problemas': 0,
    'Trabajo con otros': 0,
    'Compromiso y Responsabilidad': 0,
    'Aprender a Aprender': 0,
  };

  for (const ev of filtered) {
    if (counts[ev.capacity] !== undefined) {
      counts[ev.capacity] += 1;
    }
    // Si jugó en modo cooperativo 2P, también fortalece "Trabajo con otros"
    if (ev.coopMode && ev.capacity !== 'Trabajo con otros') {
      counts['Trabajo con otros'] += 0.5;
    }
  }

  return FUNDAMENTAL_CAPACITIES.map((cap) => ({
    capacity: cap,
    score: Math.round(counts[cap] * 10) / 10,
  }));
}

/**
 * Envía registros pendientes al Google Apps Script Web App (`doPost`).
 * Usa Content-Type text/plain;charset=utf-8 para evitar bloqueos CORS de preflight
 * en navegadores escolares mientras Apps Script lee `JSON.parse(e.postData.contents)`.
 */
export async function syncEventsToGoogleSheets(
  scriptUrl: string,
  events: ProgressEventRecord[]
): Promise<{ ok: boolean; message: string; syncedIds: string[] }> {
  if (!scriptUrl) {
    return { ok: false, message: 'Ingresá la URL de tu Google Apps Script primero.', syncedIds: [] };
  }
  const pending = events.filter((e) => !e.syncedToSheet);
  if (pending.length === 0) {
    return { ok: true, message: 'Todos los registros locales ya están sincronizados.', syncedIds: [] };
  }

  // Agrupar resumen por alumno más reciente
  const latest = pending[pending.length - 1];
  const studentEvents = events.filter((e) => e.studentName === latest.studentName);
  const capList = computeCapacityStats(studentEvents, latest.studentName);
  const capMap: Record<string, number> = {};
  for (const item of capList) {
    capMap[item.capacity] = item.score;
  }
  const totalSparks = studentEvents.reduce((acc, e) => acc + (e.completed ? e.sparksEarned : 0), 0);

  const payload = {
    events: pending,
    summary: {
      studentName: latest.studentName,
      grade: latest.grade,
      capacities: capMap,
      totalSparks,
    },
  };

  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data.ok) {
      throw new Error(data.error || 'Error en Apps Script');
    }

    return {
      ok: true,
      message: `Se sincronizaron ${pending.length} registro(s) en Google Sheets.`,
      syncedIds: pending.map((p) => p.id),
    };
  } catch (err) {
    return {
      ok: false,
      message: `No se pudo conectar con Google Sheets (${err instanceof Error ? err.message : 'verificá permisos de Web App'}). Los datos siguen a salvo en esta Chromebook.`,
      syncedIds: [],
    };
  }
}

export async function fetchEventsFromGoogleSheets(
  scriptUrl: string
): Promise<{ ok: boolean; events: ProgressEventRecord[]; message: string }> {
  if (!scriptUrl) {
    return { ok: false, events: [], message: 'Falta configurar la URL del Apps Script.' };
  }
  try {
    const res = await fetch(scriptUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.events)) {
      throw new Error(data.error || 'Respuesta inválida');
    }
    const remoteEvents: ProgressEventRecord[] = data.events.map((ev: ProgressEventRecord) => ({
      ...ev,
      syncedToSheet: true,
    }));
    return {
      ok: true,
      events: remoteEvents,
      message: `Se descargaron ${remoteEvents.length} registros desde Google Sheets.`,
    };
  } catch (err) {
    return {
      ok: false,
      events: [],
      message: `Error al leer Google Sheets: ${err instanceof Error ? err.message : 'red'}`,
    };
  }
}

export function exportProgressCsv(events: ProgressEventRecord[]): string {
  const headers = [
    'Fecha',
    'Alumno',
    'Escuela_Curso',
    'Ciclo',
    'Grado',
    'Isla',
    'Area',
    'Capacidad_Fundamental',
    'Eje',
    'Desafio',
    'Completado',
    'Intentos',
    'Ventanas_Aprender',
    'Chispas',
    'Modo_2P',
  ];
  const rows = events.map((e) => [
    e.timestamp,
    `"${e.studentName.replace(/"/g, '""')}"`,
    `"${(e.schoolRoom || '').replace(/"/g, '""')}"`,
    e.cycle,
    e.grade,
    e.island,
    `"${e.area}"`,
    `"${e.capacity}"`,
    `"${e.axis}"`,
    `"${e.challengeTitle.replace(/"/g, '""')}"`,
    e.completed ? 'Logrado' : 'En progreso',
    e.attempts,
    e.hintsUsed,
    e.sparksEarned,
    e.coopMode ? 'Si' : 'No',
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
