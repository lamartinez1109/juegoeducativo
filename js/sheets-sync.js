/**
 * Módulo de sincronización con Google Sheets (Google Apps Script),
 * prevención de registros duplicados (idempotencia) y persistencia del
 * banco curricular personalizable por docentes.
 */
import { FUNDAMENTAL_CAPACITIES } from './data/curriculum-bank.js';

const STORAGE_EVENTS_KEY = 'guardianes_oasis_events_v1';
const STORAGE_URL_KEY = 'guardianes_oasis_sheets_url_v1';
const STORAGE_CUSTOM_BANK_KEY = 'guardianes_oasis_custom_bank_v1';

export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwTnOhqgr6nZY2WEnQ1tVOm4FgoedcsNHrNOj9EUleaNnnCDfGosBsxk2_Pe0TyDChW/exec';

export function dedupeProgressEvents(events) {
  const byId = new Map();
  for (const ev of Array.isArray(events) ? events : []) {
    if (!ev || typeof ev !== 'object') continue;
    const id = String(ev.id || '').trim();
    if (!id) continue;
    const prev = byId.get(id);
    if (!prev) {
      byId.set(id, {
        ...ev,
        hintsAuto: Number(ev.hintsAuto ?? 0),
        hintsRequested: Number(ev.hintsRequested ?? 0),
        hintsUsed: Number(ev.hintsUsed ?? Number(ev.hintsAuto || 0) + Number(ev.hintsRequested || 0)),
      });
    } else {
      byId.set(id, {
        ...prev,
        ...ev,
        syncedToSheet: Boolean(prev.syncedToSheet || ev.syncedToSheet),
      });
    }
  }
  return Array.from(byId.values());
}

export function loadProgressEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return dedupeProgressEvents(parsed);
  } catch {
    return [];
  }
}

export function saveProgressEvents(events) {
  try {
    const clean = dedupeProgressEvents(events);
    localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota or blocked storage gracefully
  }
}

export function getSavedAppsScriptUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_URL_KEY);
    return saved && saved.trim() ? saved.trim() : DEFAULT_APPS_SCRIPT_URL;
  } catch {
    return DEFAULT_APPS_SCRIPT_URL;
  }
}

export function setSavedAppsScriptUrl(url) {
  try {
    const trimmed = String(url || '').trim();
    localStorage.setItem(STORAGE_URL_KEY, trimmed || DEFAULT_APPS_SCRIPT_URL);
  } catch {
    // Ignore
  }
}

export function loadCurriculumCustomization() {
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

export function saveCurriculumCustomization(custom) {
  try {
    localStorage.setItem(STORAGE_CUSTOM_BANK_KEY, JSON.stringify(custom));
  } catch {
    // Ignore
  }
}

export function computeCapacityStats(events, studentName) {
  const filtered = studentName
    ? events.filter((e) => e.studentName === studentName && e.completed)
    : events.filter((e) => e.completed);

  const counts = {};
  for (const cap of FUNDAMENTAL_CAPACITIES) counts[cap] = 0;

  for (const ev of filtered) {
    if (counts[ev.capacity] !== undefined) {
      counts[ev.capacity] += 1;
    }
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
 * Envía únicamente registros no sincronizados y deduplicados al Google Apps Script.
 */
export async function syncEventsToGoogleSheets(scriptUrl, events) {
  const cleanUrl = String(scriptUrl || '').trim();
  if (!cleanUrl) {
    return { ok: false, message: 'Ingresá la URL de tu Google Apps Script primero.', syncedIds: [] };
  }

  const deduped = dedupeProgressEvents(events);
  const pending = deduped.filter((e) => !e.syncedToSheet);
  if (pending.length === 0) {
    return { ok: true, message: 'Todos los registros locales ya están sincronizados.', syncedIds: [] };
  }

  const latest = pending[pending.length - 1];
  const studentEvents = deduped.filter((e) => e.studentName === latest.studentName);
  const capList = computeCapacityStats(studentEvents, latest.studentName);
  const capMap = {};
  for (const item of capList) capMap[item.capacity] = item.score;
  const totalSparks = studentEvents.reduce(
    (acc, e) => acc + (e.completed ? Number(e.sparksEarned || 0) : 0),
    0
  );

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
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data.ok) throw new Error(data.error || 'Error en Apps Script');

    return {
      ok: true,
      message: `Se sincronizaron ${pending.length} registro(s) en Google Sheets (sin duplicados).`,
      syncedIds: pending.map((p) => p.id),
    };
  } catch (err) {
    return {
      ok: false,
      message: `No se pudo conectar con Google Sheets (${err instanceof Error ? err.message : 'verificá permisos de Web App'}). Los datos siguen guardados en este equipo.`,
      syncedIds: [],
    };
  }
}

export async function fetchEventsFromGoogleSheets(scriptUrl) {
  const cleanUrl = String(scriptUrl || '').trim();
  if (!cleanUrl) {
    return { ok: false, events: [], message: 'Falta configurar la URL del Apps Script.' };
  }
  try {
    const res = await fetch(cleanUrl, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.events)) {
      throw new Error(data.error || 'Respuesta inválida');
    }
    const remoteEvents = dedupeProgressEvents(
      data.events.map((ev) => ({
        ...ev,
        syncedToSheet: true,
      }))
    );
    return {
      ok: true,
      events: remoteEvents,
      message: `Se descargaron ${remoteEvents.length} registros únicos desde Google Sheets.`,
    };
  } catch (err) {
    return {
      ok: false,
      events: [],
      message: `Error al leer Google Sheets: ${err instanceof Error ? err.message : 'red'}`,
    };
  }
}

export function exportProgressCsv(events) {
  const headers = [
    'Fecha',
    'ID_Registro',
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
    'Pistas_Total',
    'Pistas_Automaticas',
    'Pistas_Solicitadas',
    'Chispas',
    'Modo_2P',
  ];
  const rows = events.map((e) => [
    e.timestamp,
    e.id,
    `"${String(e.studentName || '').replace(/"/g, '""')}"`,
    `"${String(e.schoolRoom || '').replace(/"/g, '""')}"`,
    e.cycle,
    e.grade,
    e.island,
    `"${String(e.area || '')}"`,
    `"${String(e.capacity || '')}"`,
    `"${String(e.axis || '')}"`,
    `"${String(e.challengeTitle || '').replace(/"/g, '""')}"`,
    e.completed ? 'Logrado' : 'En progreso',
    Number(e.attempts || 1),
    Number(e.hintsUsed || 0),
    Number(e.hintsAuto || 0),
    Number(e.hintsRequested || 0),
    Number(e.sparksEarned || 0),
    e.coopMode ? 'Si' : 'No',
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
