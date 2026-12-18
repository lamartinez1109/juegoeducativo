/**
 * Panel Docente nativo (sin React):
 * - Pestaña 1: Seguimiento, KPIs (pistas automáticas vs solicitadas), 6 Capacidades,
 *   cobertura por áreas, trayectoria por alumno y sincronización Google Sheets.
 * - Pestaña 2: Banco de Consignas (alta, baja, modificación, JSON import/export y restaurar base).
 * - Pestaña 3: Seguridad y Datos Escolares (aviso honesto sobre apps estáticas).
 */
import { resolveActivityType } from './activities/activity-engine.js';
import { getActivityTypeMeta } from './activities/activity-types.js';
import {
  FUNDAMENTAL_CAPACITIES,
  GRADE_CYCLE_MAP,
  TRANSVERSAL_AXES,
  getAreasForGrade,
  getChallengesForGradeAndArea,
} from './data/curriculum-bank.js';
import { escapeHtml } from './game-save.js';
import {
  clearLocalEvents,
  deleteChallengeCustomization,
  getActiveBank,
  importCustomization,
  markEventsSynced,
  mergeRemoteEvents,
  resetCustomization,
  saveChallengeCustomization,
  state,
  updateScriptUrl,
} from './game-state.js';
import {
  DEFAULT_APPS_SCRIPT_URL,
  computeCapacityStats,
  exportProgressCsv,
  fetchEventsFromGoogleSheets,
  syncEventsToGoogleSheets,
} from './sheets-sync.js';
import { ISLANDS } from './world-config.js';

const APPS_SCRIPT_SNIPPET = `var SHEET_PROGRESS = 'Progreso_Alumnos';
var SHEET_CAPACITIES = 'Resumen_Capacidades';

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = ss.getSheetByName(SHEET_PROGRESS) || ss.insertSheet(SHEET_PROGRESS);
  if (p.getLastRow() === 0) {
    p.appendRow(['Timestamp','ID_Registro','Alumno','Escuela_Curso','Ciclo','Grado','Isla','Area_Curricular','Capacidad_Fundamental','Eje_Transversal','Desafio_ID','Desafio_Titulo','Estado','Intentos','Ventanas_Aprender_Pistas','Chispas_Ganadas','Modo_Cooperativo_2P']);
  }
}

function doPost(e) {
  setupSheets();
  var p = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PROGRESS);
  var payload = JSON.parse(e.postData.contents || '{}');
  var events = payload.events || [];
  var existingIds = {};
  if (p.getLastRow() > 1) {
    var col = p.getRange(2, 2, p.getLastRow() - 1, 1).getValues();
    for (var k = 0; k < col.length; k++) if (col[k][0]) existingIds[String(col[k][0])] = true;
  }
  var inserted = 0;
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    var id = String(ev.id || '');
    if (id && existingIds[id]) continue;
    p.appendRow([ev.timestamp, id, ev.studentName, ev.schoolRoom, ev.cycle, ev.grade, ev.island, ev.area, ev.capacity, ev.axis, ev.challengeId, ev.challengeTitle, ev.completed ? 'Logrado' : 'En progreso', ev.attempts, ev.hintsUsed, ev.sparksEarned, ev.coopMode ? 'Si (2P)' : 'No (1P)']);
    if (id) existingIds[id] = true;
    inserted++;
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, inserted: inserted })).setMimeType(ContentService.MimeType.JSON);
}`;

const TEACHER_ACCESS_SHA256 =
  'f0b3f852ee122e8caefc31575de1c86b8b1f088be9d3749d7f0b41424b8bb4ca';

let ui = {
  unlocked: false,
  pinInput: '',
  pinError: '',
  showPinText: false,
  tab: 'tracking', // 'tracking' | 'bank' | 'security'
  gradeFilter: 'all',
  searchQuery: '',
  syncMessage: '',
  isSyncing: false,
  confirmClearLocal: false,
  bankGrade: 'all',
  bankArea: 'all',
  bankSearch: '',
  bankLimit: 30,
  bankFeedback: '',
  confirmDeleteId: null,
  confirmResetBank: false,
  showScriptModal: false,
  editorChallenge: undefined, // undefined = closed, null = new, obj = edit
  editorType: 'multiple_choice',
  editorDraft: null,
  editorError: '',
};

async function sha256Hex(text) {
  if (!window.crypto || !window.crypto.subtle) {
    return null;
  }
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function renderTeacherGate(container, onBack) {
  container.innerHTML = `
    <div class="teacher-screen" style="display:flex;align-items:center;justify-content:center;padding:24px;">
      <div class="modal-card modal-card-sm" style="animation:none;">
        <div class="modal-header">
          <div>
            <span class="badge badge-sky">Acceso Docente</span>
            <h1 class="challenge-title" style="margin-top:6px;">🔒 Panel Docente Protegido</h1>
            <p class="challenge-sub">Ingresá la clave de acceso para consultar reportes y editar consignas.</p>
          </div>
          <button type="button" class="modal-close" id="tg-back-x" aria-label="Volver al juego">×</button>
        </div>
        <form class="modal-body" id="tg-form">
          <div>
            <label class="field-label" for="tg-pin-input">Clave / PIN docente</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input
                id="tg-pin-input"
                type="${ui.showPinText ? 'text' : 'password'}"
                class="field-input"
                value="${escapeHtml(ui.pinInput)}"
                placeholder="Ingresá la clave docente..."
                autocomplete="off"
                autofocus
              />
              <button type="button" class="btn btn-soft btn-sm" id="tg-toggle-vis" style="min-height:44px;white-space:nowrap;">
                ${ui.showPinText ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          ${
            ui.pinError
              ? `<div class="feedback-banner" style="margin-top:0;background:#fff1f2;color:#881337;border:1px solid #fecdd3;">${escapeHtml(ui.pinError)}</div>`
              : ''
          }

          <div class="tip-box" style="margin-top:2px;">
            <strong>Nota de privacidad escolar</strong>
            Este bloqueo evita que los estudiantes entren por error desde la Chromebook. Como el sitio es estático, para proteger datos reales de menores se recomienda controlar permisos también desde Google Drive / Apps Script.
          </div>

          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:4px;">
            <button type="button" class="btn btn-outline" id="tg-back">← Volver al Juego</button>
            <button type="submit" class="btn btn-primary">Ingresar al Panel</button>
          </div>
        </form>
      </div>
    </div>`;

  const goBack = () => {
    ui.pinInput = '';
    ui.pinError = '';
    ui.showPinText = false;
    onBack();
  };

  container.querySelector('#tg-back')?.addEventListener('click', goBack);
  container.querySelector('#tg-back-x')?.addEventListener('click', goBack);
  container.querySelector('#tg-toggle-vis')?.addEventListener('click', () => {
    const inp = container.querySelector('#tg-pin-input');
    ui.pinInput = inp ? inp.value : ui.pinInput;
    ui.showPinText = !ui.showPinText;
    renderTeacherGate(container, onBack);
  });

  container.querySelector('#tg-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = container.querySelector('#tg-pin-input');
    const normalized = String(inp ? inp.value : '').trim().toLowerCase();
    ui.pinInput = '';

    if (!normalized) {
      ui.pinError = 'Ingresá la clave docente para continuar.';
      renderTeacherGate(container, onBack);
      return;
    }

    const digest = await sha256Hex(normalized);
    if (!digest) {
      ui.pinError = 'Tu navegador no permite validar la clave de forma segura en este contexto (usá HTTPS o localhost).';
      renderTeacherGate(container, onBack);
      return;
    }

    if (digest === TEACHER_ACCESS_SHA256) {
      ui.unlocked = true;
      ui.pinError = '';
      ui.showPinText = false;
      renderTeacherPanel(container, onBack);
    } else {
      ui.pinError = 'Clave incorrecta. Intentá nuevamente.';
      renderTeacherGate(container, onBack);
    }
  });
}

export function renderTeacherPanel(container, onBack) {
  if (!ui.unlocked) {
    renderTeacherGate(container, onBack);
    return;
  }

  const bank = getActiveBank();
  const events = state.events;
  const filteredEvents = events
    .filter((e) => (ui.gradeFilter === 'all' ? true : Number(e.grade) === Number(ui.gradeFilter)))
    .filter((e) => {
      const q = ui.searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        String(e.studentName || '').toLowerCase().includes(q) ||
        String(e.area || '').toLowerCase().includes(q) ||
        String(e.challengeTitle || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const pendingSync = events.filter((e) => !e.syncedToSheet).length;

  container.innerHTML = `
    <div class="teacher-screen">
      <header class="teacher-header">
        <div class="teacher-header-inner">
          <div class="teacher-title-wrap">
            <button type="button" class="btn btn-outline btn-sm" id="tp-back">← Volver al Juego</button>
            <div>
              <h1>Panel Docente · Seguimiento DCP Mendoza</h1>
              <p>Progreso por alumno, pistas automáticas vs. solicitadas, banco editable y Google Sheets</p>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-soft btn-sm" id="tp-lock" title="Bloquear panel antes de dejar la Chromebook">
              🔒 Bloquear panel
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="tp-export-csv" ${filteredEvents.length === 0 ? 'disabled' : ''}>
              ⬇ Exportar CSV
            </button>
            <button type="button" class="btn btn-sky btn-sm" id="tp-open-script">
              📄 Código Google Apps Script (.gs)
            </button>
          </div>
        </div>

        <nav class="teacher-tabs" aria-label="Secciones del panel docente">
          <button type="button" class="tab-btn ${ui.tab === 'tracking' ? 'active' : ''}" data-tp-tab="tracking">
            📊 Seguimiento y Google Sheets
          </button>
          <button type="button" class="tab-btn ${ui.tab === 'bank' ? 'active-emerald' : ''}" data-tp-tab="bank">
            📚 Banco de Consignas (${bank.length})
          </button>
          <button type="button" class="tab-btn ${ui.tab === 'security' ? 'active' : ''}" data-tp-tab="security">
            🛡️ Seguridad y Datos Escolares
          </button>
        </nav>
      </header>

      <main class="teacher-main">
        ${
          ui.tab === 'tracking'
            ? renderTrackingHtml(events, filteredEvents, pendingSync, bank)
            : ui.tab === 'bank'
            ? renderBankHtml(bank)
            : renderSecurityHtml()
        }
      </main>

      ${ui.showScriptModal ? renderScriptModalHtml() : ''}
      ${ui.editorChallenge !== undefined ? renderEditorModalHtml() : ''}
    </div>`;

  bindTeacherEvents(container, onBack, filteredEvents);
}

function renderTrackingHtml(allEvents, filteredEvents, pendingSync, bank) {
  const studentsMap = new Map();
  for (const ev of filteredEvents) {
    const key = `${ev.studentName}__${ev.grade}`;
    const prev = studentsMap.get(key) || {
      studentName: ev.studentName,
      schoolRoom: ev.schoolRoom || 'Sin sección',
      grade: Number(ev.grade),
      completedCount: 0,
      totalSparks: 0,
      hintsAuto: 0,
      hintsRequested: 0,
      coopSessions: 0,
    };
    if (ev.completed) prev.completedCount += 1;
    prev.totalSparks += Number(ev.sparksEarned || 0);
    prev.hintsAuto += Number(ev.hintsAuto || 0);
    prev.hintsRequested += Number(ev.hintsRequested || 0);
    if (ev.coopMode) prev.coopSessions += 1;
    studentsMap.set(key, prev);
  }
  const students = Array.from(studentsMap.values());

  const totalAuto = filteredEvents.reduce((a, e) => a + Number(e.hintsAuto || 0), 0);
  const totalReq = filteredEvents.reduce((a, e) => a + Number(e.hintsRequested || 0), 0);
  const totalCoop = filteredEvents.filter((e) => e.coopMode).length;
  const totalDone = filteredEvents.filter((e) => e.completed).length;

  const capStats = computeCapacityStats(filteredEvents);
  const maxCap = Math.max(1, ...capStats.map((c) => c.score));

  const areaGrade = ui.gradeFilter === 'all' ? 1 : Number(ui.gradeFilter);
  const areas = getAreasForGrade(areaGrade);
  const areaCov = areas.map((area) => {
    const total = getChallengesForGradeAndArea(areaGrade, area, bank).length;
    const done = new Set(
      filteredEvents
        .filter((e) => Number(e.grade) === areaGrade && e.area === area && e.completed)
        .map((e) => e.challengeId)
    ).size;
    return { area, total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  });

  return `
    <section class="panel-card panel-card-sky">
      <div class="sync-row">
        <div class="sync-input-col">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <label class="field-label" for="tp-url-input" style="margin:0;">URL de la Aplicación Web (Google Apps Script)</label>
            ${
              state.scriptUrl.trim() !== DEFAULT_APPS_SCRIPT_URL
                ? `<button type="button" class="btn btn-soft btn-sm" id="tp-restore-url" style="min-height:28px;padding:2px 8px;">Restaurar URL por defecto</button>`
                : ''
            }
          </div>
          <p style="font-size:0.74rem;color:#64748b;margin:3px 0 7px;">
            Sincronización idempotente (evita duplicados mediante <code>ID_Registro</code>).
          </p>
          <input id="tp-url-input" type="url" class="field-input" value="${escapeHtml(state.scriptUrl)}" placeholder="${escapeHtml(DEFAULT_APPS_SCRIPT_URL)}" />
        </div>

        <div class="sync-buttons">
          <button type="button" class="btn btn-primary" id="tp-push" ${ui.isSyncing ? 'disabled' : ''}>
            ${ui.isSyncing ? 'Sincronizando...' : `☁ Enviar pendientes (${pendingSync})`}
          </button>
          <button type="button" class="btn btn-outline" id="tp-pull" ${ui.isSyncing ? 'disabled' : ''}>
            🔄 Traer desde Sheet
          </button>
        </div>
      </div>
      ${ui.syncMessage ? `<div class="feedback-banner">${escapeHtml(ui.syncMessage)}</div>` : ''}
    </section>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Estudiantes</div>
        <div class="kpi-value">${students.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Desafíos logrados</div>
        <div class="kpi-value emerald">${totalDone}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pistas automáticas</div>
        <div class="kpi-value amber">${totalAuto}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pistas solicitadas</div>
        <div class="kpi-value sky">${totalReq}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Sesiones en equipo 2P</div>
        <div class="kpi-value sky">${totalCoop}</div>
      </div>
    </section>

    <section class="panel-card">
      <div class="filter-bar">
        <div class="pill-group">
          <button type="button" class="filter-btn ${ui.gradeFilter === 'all' ? 'active' : ''}" data-tp-grade="all">Todos</button>
          ${[1, 2, 3, 4, 5, 6, 7]
            .map(
              (g) =>
                `<button type="button" class="filter-btn ${Number(ui.gradeFilter) === g ? 'active-emerald' : ''}" data-tp-grade="${g}">${g}°</button>`
            )
            .join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input type="text" id="tp-search" class="field-input" style="min-height:38px;width:210px;" value="${escapeHtml(ui.searchQuery)}" placeholder="Buscar alumno o área..." />
          ${
            allEvents.length > 0
              ? !ui.confirmClearLocal
                ? `<button type="button" class="btn btn-danger btn-sm" id="tp-clear-ask">🗑 Limpiar local</button>`
                : `<div class="inline-confirm">
                    <span>¿Borrar registros locales?</span>
                    <button type="button" class="btn btn-danger-solid btn-sm" style="min-height:28px;padding:2px 8px;" id="tp-clear-yes">Confirmar</button>
                    <button type="button" class="btn btn-soft btn-sm" style="min-height:28px;padding:2px 8px;" id="tp-clear-no">No</button>
                  </div>`
              : ''
          }
        </div>
      </div>
    </section>

    <section class="two-col-grid">
      <div class="panel-card">
        <h2 style="font-size:1rem;">6 Capacidades Fundamentales (DCP Mendoza)</h2>
        <div class="capacity-list">
          ${FUNDAMENTAL_CAPACITIES.map((cap) => {
            const stat = capStats.find((s) => s.capacity === cap);
            const val = stat ? stat.score : 0;
            const pct = Math.round((val / maxCap) * 100);
            return `
              <div>
                <div class="capacity-label-row">
                  <span>${escapeHtml(cap)}</span>
                  <span class="mono-num">${val} pts</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${val > 0 ? Math.max(8, pct) : 0}%"></div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div class="panel-card">
        <h2 style="font-size:1rem;">Cobertura por Áreas · ${areaGrade}° Grado (${areaCov.reduce((a, x) => a + x.total, 0)} consignas)</h2>
        <div class="area-coverage-grid">
          ${areaCov
            .map(
              (item) => `
            <div class="area-cov-item">
              <div style="font-size:0.78rem;font-weight:800;color:#0f172a;">${escapeHtml(item.area)}</div>
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#475569;margin:4px 0;">
                <span>Disponibles: ${item.total}</span>
                <strong class="mono-num" style="color:#047857;">${item.done}/${item.total}</strong>
              </div>
              <div class="progress-track" style="height:6px;">
                <div class="progress-fill" style="width:${item.pct}%"></div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="panel-card">
      <h2 style="font-size:1rem;">Trayectoria por Alumno</h2>
      ${
        students.length === 0
          ? `<div class="empty-box">Aún no hay registros en este filtro. ¡Jugá en cualquier isla o traé datos desde Google Sheets!</div>`
          : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Alumno</th><th>Escuela / Sección</th><th>Grado</th><th>Logrados</th><th>Pistas Auto</th><th>Pistas Solic.</th><th>Modo 2P</th><th>Chispas</th>
                </tr>
              </thead>
              <tbody>
                ${students
                  .map(
                    (s) => `
                  <tr>
                    <td><strong>${escapeHtml(s.studentName)}</strong></td>
                    <td>${escapeHtml(s.schoolRoom)}</td>
                    <td>${s.grade}° Grado</td>
                    <td class="mono-num" style="color:#047857;font-weight:800;">${s.completedCount}</td>
                    <td class="mono-num" style="color:#b45309;font-weight:700;">${s.hintsAuto}</td>
                    <td class="mono-num" style="color:#0369a1;font-weight:700;">${s.hintsRequested}</td>
                    <td class="mono-num">${s.coopSessions}</td>
                    <td class="mono-num"><strong>✨ ${s.totalSparks}</strong></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
      }
    </section>

    <section class="two-col-grid">
      <div class="panel-card">
        <h2 style="font-size:1rem;">Oportunidades de Acompañamiento (Dificultades frecuentes)</h2>
        <p style="font-size:0.74rem;color:#64748b;margin:4px 0 10px;">
          Consignas donde más se solicitaron pistas o intentos. La cantidad de intentos no se interpreta como calificación automática.
        </p>
        ${(() => {
          const byCh = new Map();
          for (const ev of filteredEvents) {
            const key = `${ev.grade}__${ev.challengeId}`;
            const cur = byCh.get(key) || {
              title: ev.challengeTitle,
              area: ev.area,
              grade: ev.grade,
              count: 0,
              hints: 0,
              attempts: 0,
            };
            cur.count += 1;
            cur.hints += Number(ev.hintsUsed || 0);
            cur.attempts += Number(ev.attempts || 1);
            byCh.set(key, cur);
          }
          const top = Array.from(byCh.values())
            .filter((x) => x.hints > 0 || x.attempts > x.count)
            .sort((a, b) => b.hints * 2 + b.attempts - (a.hints * 2 + a.attempts))
            .slice(0, 6);
          if (top.length === 0) {
            return `<div class="empty-box" style="padding:14px;">Sin consignas con pedidos frecuentes de pistas en este filtro.</div>`;
          }
          return `<div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Consigna</th><th>Área</th><th>Pistas</th><th>Intentos</th></tr></thead>
              <tbody>
                ${top
                  .map(
                    (it) => `<tr>
                      <td><strong>${escapeHtml(it.title)}</strong> <span style="font-size:0.7rem;color:#64748b;">(${it.grade}°)</span></td>
                      <td>${escapeHtml(it.area)}</td>
                      <td class="mono-num" style="color:#b45309;font-weight:700;">${it.hints}</td>
                      <td class="mono-num">${it.attempts}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`;
        })()}
      </div>

      <div class="panel-card">
        <h2 style="font-size:1rem;">Evolución por Sesiones (Historial)</h2>
        <p style="font-size:0.74rem;color:#64748b;margin:4px 0 10px;">
          Comparativa de desafíos completados, formatos utilizados y trabajo cooperativo por fecha.
        </p>
        ${(() => {
          const byDay = new Map();
          for (const ev of filteredEvents) {
            const d = new Date(ev.timestamp).toLocaleDateString('es-AR');
            const cur = byDay.get(d) || { date: d, done: 0, coop: 0, types: new Set() };
            if (ev.completed) cur.done += 1;
            if (ev.coopMode) cur.coop += 1;
            if (ev.activityType) cur.types.add(ev.activityType);
            byDay.set(d, cur);
          }
          const rows = Array.from(byDay.values()).slice(0, 8);
          if (rows.length === 0) {
            return `<div class="empty-box" style="padding:14px;">Aún no hay sesiones registradas en este filtro.</div>`;
          }
          return `<div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Fecha</th><th>Desafíos</th><th>Modo 2P</th><th>Formatos</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `<tr>
                      <td class="mono-num"><strong>${escapeHtml(r.date)}</strong></td>
                      <td class="mono-num" style="color:#047857;font-weight:800;">${r.done}</td>
                      <td class="mono-num">${r.coop}</td>
                      <td style="font-size:0.72rem;color:#475569;">${escapeHtml(Array.from(r.types).join(', ') || 'opción múltiple')}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`;
        })()}
      </div>
    </section>

    <section class="panel-card">
      <h2 style="font-size:1rem;">Bitácora de Evaluación Formativa</h2>
      ${
        filteredEvents.length === 0
          ? `<p style="font-size:0.82rem;color:#64748b;margin-top:8px;">Sin registros para mostrar.</p>`
          : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Fecha</th><th>Alumno</th><th>Grado</th><th>Área</th><th>Desafío</th><th>Formato</th><th>Intentos</th><th>Pistas (A/S)</th><th>Equipo</th><th>Sheet</th>
                </tr>
              </thead>
              <tbody>
                ${filteredEvents
                  .slice(0, 60)
                  .map(
                    (ev) => `
                  <tr>
                    <td class="mono-num">${new Date(ev.timestamp).toLocaleDateString('es-AR')}</td>
                    <td><strong>${escapeHtml(ev.studentName)}</strong></td>
                    <td>${ev.grade}°</td>
                    <td>${escapeHtml(ev.area)}</td>
                    <td>${escapeHtml(ev.challengeTitle)}</td>
                    <td style="font-size:0.72rem;color:#475569;">${escapeHtml(ev.activityType || 'multiple_choice')}</td>
                    <td class="mono-num">${ev.attempts}</td>
                    <td class="mono-num">${Number(ev.hintsAuto || 0)}A / ${Number(ev.hintsRequested || 0)}S</td>
                    <td>${ev.coopMode ? '🤝 2P' : '1P'}</td>
                    <td>${ev.syncedToSheet ? '<span style="color:#047857;font-weight:800;">Sincronizado</span>' : 'Local'}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
      }
    </section>`;
}

function renderBankHtml(bank) {
  const addedSet = new Set(state.customization.added.map((c) => c.id));
  const hasCustom =
    state.customization.added.length > 0 ||
    Object.keys(state.customization.updated).length > 0 ||
    state.customization.deletedIds.length > 0;

  const areas =
    ui.bankGrade === 'all'
      ? Array.from(new Set(bank.map((c) => c.area)))
      : getAreasForGrade(Number(ui.bankGrade));

  const q = ui.bankSearch.trim().toLowerCase();
  const filtered = bank
    .filter((c) => (ui.bankGrade === 'all' ? true : Number(c.grade) === Number(ui.bankGrade)))
    .filter((c) => (ui.bankArea === 'all' ? true : c.area === ui.bankArea))
    .filter((c) => {
      if (!q) return true;
      return (
        String(c.title || '').toLowerCase().includes(q) ||
        String(c.question || '').toLowerCase().includes(q) ||
        String(c.subArea || '').toLowerCase().includes(q) ||
        String(c.area || '').toLowerCase().includes(q)
      );
    });

  const islandNames = new Map(ISLANDS.map((i) => [i.id, i.name]));

  return `
    <section class="panel-card panel-card-emerald">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <h2 style="font-size:1.1rem;">Gestión de Consignas Curriculares</h2>
          <p style="font-size:0.78rem;color:#475569;margin-top:3px;">
            Agregá, modificá o eliminá consignas. Los cambios se reflejan inmediatamente en el juego 3D.
          </p>
          ${
            hasCustom
              ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                  <span class="badge badge-emerald">+${state.customization.added.length} agregadas</span>
                  <span class="badge badge-sky">${Object.keys(state.customization.updated).length} modificadas</span>
                  <span class="badge badge-rose">${state.customization.deletedIds.length} eliminadas</span>
                </div>`
              : ''
          }
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" class="btn btn-primary" id="bk-add">+ Nueva Consigna</button>
          <button type="button" class="btn btn-outline btn-sm" id="bk-export">⬇ Exportar JSON</button>
          <button type="button" class="btn btn-outline btn-sm" id="bk-import">⬆ Importar JSON</button>
          <input type="file" id="bk-file-input" accept="application/json" class="hidden" />
          ${
            hasCustom
              ? !ui.confirmResetBank
                ? `<button type="button" class="btn btn-soft btn-sm" id="bk-reset-ask">↺ Restaurar originales</button>`
                : `<div class="inline-confirm">
                    <span>¿Restaurar las 460 base?</span>
                    <button type="button" class="btn btn-danger-solid btn-sm" style="min-height:28px;padding:2px 8px;" id="bk-reset-yes">Sí</button>
                    <button type="button" class="btn btn-soft btn-sm" style="min-height:28px;padding:2px 8px;" id="bk-reset-no">No</button>
                  </div>`
              : ''
          }
        </div>
      </div>

      ${
        ui.bankFeedback
          ? `<div class="feedback-banner emerald"><span>${escapeHtml(ui.bankFeedback)}</span><button type="button" class="btn btn-soft btn-sm" style="min-height:26px;padding:2px 8px;" id="bk-hide-fb">Ocultar</button></div>`
          : ''
      }
    </section>

    <section class="panel-card">
      <div class="filter-bar">
        <div class="pill-group">
          <button type="button" class="filter-btn ${ui.bankGrade === 'all' ? 'active' : ''}" data-bk-grade="all">Todos</button>
          ${[1, 2, 3, 4, 5, 6, 7]
            .map(
              (g) =>
                `<button type="button" class="filter-btn ${Number(ui.bankGrade) === g ? 'active-emerald' : ''}" data-bk-grade="${g}">${g}°</button>`
            )
            .join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <select id="bk-area" class="field-select" style="min-height:38px;width:220px;">
            <option value="all">Todas las áreas</option>
            ${areas
              .map(
                (a) =>
                  `<option value="${escapeHtml(a)}" ${ui.bankArea === a ? 'selected' : ''}>${escapeHtml(a)}</option>`
              )
              .join('')}
          </select>
          <input type="text" id="bk-search" class="field-input" style="min-height:38px;width:210px;" value="${escapeHtml(ui.bankSearch)}" placeholder="Buscar título o pregunta..." />
        </div>
      </div>
    </section>

    <div style="font-size:0.78rem;font-weight:700;color:#475569;padding:0 4px;">
      Mostrando ${Math.min(ui.bankLimit, filtered.length)} de <strong>${filtered.length}</strong> consigna(s)
    </div>

    ${
      filtered.length === 0
        ? `<div class="empty-box">No hay consignas que coincidan con este filtro.</div>`
        : `
        <div class="bank-grid">
          ${filtered
            .slice(0, ui.bankLimit)
            .map((ch) => {
              const isNew = addedSet.has(ch.id);
              const isMod = !isNew && Boolean(state.customization.updated[ch.id]);
              const isDel = ui.confirmDeleteId === ch.id;
              const actMeta = getActivityTypeMeta(resolveActivityType(ch));
              return `
                <article class="bank-card">
                  <div>
                    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:center;">
                      <div style="display:flex;flex-wrap:wrap;gap:5px;">
                        <span class="badge badge-dark">${ch.grade}°</span>
                        <span class="badge badge-sky">${escapeHtml(ch.area)}</span>
                        <span class="badge badge-emerald">${escapeHtml(actMeta.badge)}</span>
                        <span class="badge badge-slate">${escapeHtml(islandNames.get(ch.island) || ch.island)}</span>
                        ${isNew ? `<span class="badge badge-solid-emerald">Nueva</span>` : ''}
                        ${isMod ? `<span class="badge badge-solid-amber">Modificada</span>` : ''}
                      </div>
                      <span class="mono-num" style="font-size:0.72rem;font-weight:800;color:#b45309;">+${ch.sparksReward} ✨</span>
                    </div>
                    <h3 style="margin-top:8px;font-size:0.94rem;">${escapeHtml(ch.title)}</h3>
                    <p style="margin-top:4px;font-size:0.78rem;color:#334155;line-height:1.42;">${escapeHtml(ch.question)}</p>
                    <div class="bank-card-options">
                      ${
                        ch.type === 'match' && Array.isArray(ch.matchPairs) && ch.matchPairs.length >= 2
                          ? ch.matchPairs
                              .map(
                                (p) => `
                              <div class="bank-opt correct">
                                <span><strong>${escapeHtml(p.left)}</strong> → ${escapeHtml(p.right)}</span>
                                <span>↔</span>
                              </div>`
                              )
                              .join('')
                          : ch.options
                              .map(
                                (opt, i) => `
                              <div class="bank-opt ${i === ch.correctIndex ? 'correct' : ''}">
                                <span><strong>${ch.type === 'true_false' ? '' : `${String.fromCharCode(65 + i)}. `}</strong>${escapeHtml(opt)}</span>
                                <span>${i === ch.correctIndex ? '✔' : ''}</span>
                              </div>`
                              )
                              .join('')
                      }
                    </div>
                  </div>
                  <div class="bank-card-foot">
                    <span style="font-size:0.7rem;color:#64748b;">${escapeHtml(ch.capacity)} · ${escapeHtml(ch.axis)}</span>
                    <div>
                      ${
                        !isDel
                          ? `
                            <button type="button" class="btn btn-outline btn-sm" data-edit-id="${escapeHtml(ch.id)}">✎ Modificar</button>
                            <button type="button" class="btn btn-danger btn-sm" data-del-ask="${escapeHtml(ch.id)}">Eliminar</button>`
                          : `
                            <div class="inline-confirm">
                              <span>¿Eliminar?</span>
                              <button type="button" class="btn btn-danger-solid btn-sm" style="min-height:28px;padding:2px 8px;" data-del-yes="${escapeHtml(ch.id)}">Sí</button>
                              <button type="button" class="btn btn-soft btn-sm" style="min-height:28px;padding:2px 8px;" data-del-no="1">No</button>
                            </div>`
                      }
                    </div>
                  </div>
                </article>`;
            })
            .join('')}
        </div>
        ${
          ui.bankLimit < filtered.length
            ? `<div style="text-align:center;"><button type="button" class="btn btn-outline" id="bk-more">Mostrar más (${filtered.length - ui.bankLimit} restantes)</button></div>`
            : ''
        }`
    }`;
}

function renderSecurityHtml() {
  return `
    <section class="panel-card panel-card-amber">
      <h2 style="font-size:1.1rem;color:#78350f;">Aviso importante sobre sitios estáticos y datos escolares</h2>
      <ul class="security-list">
        <li><strong>Alcance de la clave docente:</strong> el panel solicita una clave de acceso (validada mediante hash SHA-256 en el navegador) y se bloquea automáticamente al volver al juego. Esto impide el acceso accidental de los estudiantes, pero en un sitio estático (GitHub Pages) no reemplaza una autenticación real del lado servidor.</li>
        <li><strong>Minimización de datos:</strong> usá nombres de pila, apodos o iniciales durante las pruebas y prácticas escolares (ej. <em>“Sofía M.”</em> o <em>“Guardián 1”</em>).</li>
        <li><strong>Para uso real institucional:</strong> controlá los permisos desde Google Drive / Apps Script o implementá autenticación en un backend institucional con control de acceso del lado servidor.</li>
        <li><strong>Prevención de duplicados:</strong> cada intento registrado genera un <code>ID_Registro</code> único, evitando duplicaciones al re-sincronizar con Google Sheets o fusionar respaldos.</li>
        <li><strong>Guardado local y respaldos:</strong> el progreso de los alumnos y las consignas editadas se guardan en el navegador (<code>localStorage</code>). Si se trabaja en computadoras compartidas, usá las opciones de exportación/importación JSON.</li>
      </ul>
    </section>

    <section class="panel-card">
      <h2 style="font-size:1.05rem;">Arquitectura sin React (Versión 1.1)</h2>
      <p style="margin-top:6px;font-size:0.84rem;color:#475569;line-height:1.5;">
        La interfaz, la navegación, las misiones, los logros, los desafíos y este Panel Docente funcionan con
        <strong>HTML5, CSS3 y JavaScript nativo (ES Modules)</strong>. <strong>Three.js</strong> se utiliza
        exclusivamente para renderizar el entorno 3D de las 4 islas flotantes de Mendoza.
      </p>
    </section>`;
}

function renderScriptModalHtml() {
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <h2 class="challenge-title">Google Apps Script (Code.gs)</h2>
            <p class="challenge-sub">También incluido completo en <code>/public/apps-script/Code.gs</code>.</p>
          </div>
          <button type="button" class="modal-close" id="tp-script-close">×</button>
        </div>
        <div class="modal-body">
          <ol class="security-list" style="margin-top:0;">
            <li>Creá una hoja en Google Sheets y abrí <strong>Extensiones → Apps Script</strong>.</li>
            <li>Pegá el código de <code>Code.gs</code>, guardá y ejecutá <strong>setupSheets</strong> una vez.</li>
            <li>Elegí <strong>Implementar → Nueva implementación → Aplicación web</strong>.</li>
            <li>Copiá la URL <code>/exec</code> y pegala en el campo superior del Panel Docente.</li>
          </ol>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-dark btn-sm" id="tp-script-copy">Copiar código</button>
          </div>
          <pre class="code-pre">${escapeHtml(APPS_SCRIPT_SNIPPET)}</pre>
        </div>
      </div>
    </div>`;
}

function renderEditorModalHtml() {
  const ch = ui.editorChallenge;
  const draft = ui.editorDraft || {};
  const isNew = ch === null;
  const grade = Number(draft.grade ?? ch?.grade ?? (ui.bankGrade === 'all' ? 1 : ui.bankGrade));
  const areas = getAreasForGrade(grade);
  const currentArea =
    draft.area && areas.includes(draft.area)
      ? draft.area
      : ch?.area && areas.includes(ch.area)
      ? ch.area
      : areas[0];
  const currentType = ui.editorType || 'multiple_choice';
  const correctIdx = Number(draft.correctIndex ?? ch?.correctIndex ?? 0);
  const opts = draft.options || ch?.options || ['', '', ''];
  const matchPairs =
    draft.matchPairs ||
    (Array.isArray(ch?.matchPairs) && ch.matchPairs.length >= 2
      ? [
          ch.matchPairs[0] || { left: '', right: '' },
          ch.matchPairs[1] || { left: '', right: '' },
          ch.matchPairs[2] || { left: '', right: '' },
        ]
      : [
          { left: '', right: '' },
          { left: '', right: '' },
          { left: '', right: '' },
        ]);

  const editorTypeChoices = [
    { id: 'multiple_choice', label: 'Opción múltiple (3 opciones)' },
    { id: 'complete', label: 'Completar (con espacio ____)' },
    { id: 'match', label: 'Unir / Relacionar parejas' },
    { id: 'order', label: 'Ordenar secuencia' },
    { id: 'true_false', label: 'Verdadero o falso' },
  ];

  const answersSectionHtml =
    currentType === 'true_false'
      ? `
        <div class="panel-card" style="background:#f8fafc;display:flex;flex-direction:column;gap:8px;">
          <span class="field-label" style="margin:0;">Respuesta correcta (Verdadero o falso) *</span>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <label style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;border:1.5px solid ${correctIdx === 0 ? '#059669' : '#cbd5e1'};background:${correctIdx === 0 ? '#ecfdf5' : '#ffffff'};font-weight:800;font-size:0.86rem;cursor:pointer;">
              <input type="radio" name="ed-correct" value="0" ${correctIdx === 0 ? 'checked' : ''} />
              Verdadero
            </label>
            <label style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;border:1.5px solid ${correctIdx === 1 ? '#059669' : '#cbd5e1'};background:${correctIdx === 1 ? '#ecfdf5' : '#ffffff'};font-weight:800;font-size:0.86rem;cursor:pointer;">
              <input type="radio" name="ed-correct" value="1" ${correctIdx === 1 ? 'checked' : ''} />
              Falso
            </label>
          </div>
        </div>`
      : currentType === 'match'
      ? `
        <div class="panel-card" style="background:#f8fafc;display:flex;flex-direction:column;gap:8px;">
          <span class="field-label" style="margin:0;">Parejas para unir (completá al menos 2; la 3ª es opcional) *</span>
          ${[0, 1, 2]
            .map(
              (i) => `
            <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;">
              <input type="text" class="field-input" id="ed-pair-left-${i}" placeholder="Concepto ${i + 1} (ej: Cóndor)" value="${escapeHtml(matchPairs[i]?.left || '')}" ${i < 2 ? 'required' : ''} />
              <span style="font-weight:800;color:#64748b;">↔</span>
              <input type="text" class="field-input" id="ed-pair-right-${i}" placeholder="Pareja ${i + 1} (ej: Cordillera)" value="${escapeHtml(matchPairs[i]?.right || '')}" ${i < 2 ? 'required' : ''} />
            </div>`
            )
            .join('')}
        </div>`
      : `
        <div class="panel-card" style="background:#f8fafc;display:flex;flex-direction:column;gap:8px;">
          <span class="field-label" style="margin:0;">
            ${
              currentType === 'complete'
                ? 'Opciones para completar el espacio _____ * (marcá la correcta)'
                : currentType === 'order'
                ? 'Elementos de la secuencia * (marcá cuál va en el Puesto 1)'
                : 'Opciones de respuesta * (elegí la correcta)'
            }
          </span>
          ${[0, 1, 2]
            .map(
              (i) => `
            <div style="display:flex;gap:8px;align-items:center;">
              <label style="display:inline-flex;align-items:center;gap:5px;min-width:110px;font-size:0.78rem;font-weight:800;cursor:pointer;">
                <input type="radio" name="ed-correct" value="${i}" ${correctIdx === i ? 'checked' : ''} />
                Opción ${String.fromCharCode(65 + i)}
              </label>
              <input type="text" class="field-input" id="ed-opt-${i}" value="${escapeHtml(opts[i] || '')}" required />
            </div>`
            )
            .join('')}
        </div>`;

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <h2 class="challenge-title">${isNew ? 'Agregar Nueva Consigna' : 'Modificar Consigna'}</h2>
            <p class="challenge-sub">Los cambios se guardan localmente y se aplican de inmediato en los portales 3D y mazos.</p>
          </div>
          <button type="button" class="modal-close" id="ed-close">×</button>
        </div>
        <form class="modal-body" id="ed-form">
          ${ui.editorError ? `<div class="feedback-banner" style="background:#fff1f2;color:#881337;border:1px solid #fecdd3;">${escapeHtml(ui.editorError)}</div>` : ''}

          <div class="editor-grid-2">
            <div>
              <label class="field-label" for="ed-type">Tipo de actividad *</label>
              <select id="ed-type" class="field-select">
                ${editorTypeChoices
                  .map(
                    (t) =>
                      `<option value="${t.id}" ${currentType === t.id ? 'selected' : ''}>${escapeHtml(t.label)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="ed-sparks">Chispas de recompensa</label>
              <input id="ed-sparks" type="number" min="5" max="100" class="field-input" value="${Number(draft.sparksReward ?? ch?.sparksReward ?? 20)}" />
            </div>
          </div>

          <div class="editor-grid-3">
            <div>
              <label class="field-label" for="ed-grade">Grado</label>
              <select id="ed-grade" class="field-select">
                ${[1, 2, 3, 4, 5, 6, 7]
                  .map(
                    (g) =>
                      `<option value="${g}" ${grade === g ? 'selected' : ''}>${g}° Grado (${GRADE_CYCLE_MAP[g].cycle}° Ciclo)</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="ed-area">Área Curricular</label>
              <select id="ed-area" class="field-select">
                ${areas
                  .map(
                    (a) =>
                      `<option value="${escapeHtml(a)}" ${currentArea === a ? 'selected' : ''}>${escapeHtml(a)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="ed-island">Isla 3D</label>
              <select id="ed-island" class="field-select">
                ${ISLANDS.map(
                  (isl) =>
                    `<option value="${isl.id}" ${(draft.island || ch?.island || 'oasis_esmeralda') === isl.id ? 'selected' : ''}>${escapeHtml(isl.name)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="editor-grid-2">
            <div>
              <label class="field-label" for="ed-cap">Capacidad Fundamental</label>
              <select id="ed-cap" class="field-select">
                ${FUNDAMENTAL_CAPACITIES.map(
                  (cap) =>
                    `<option value="${escapeHtml(cap)}" ${(draft.capacity || ch?.capacity || 'Resolución de Problemas') === cap ? 'selected' : ''}>${escapeHtml(cap)}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label class="field-label" for="ed-axis">Eje Transversal</label>
              <select id="ed-axis" class="field-select">
                ${TRANSVERSAL_AXES.map(
                  (ax) =>
                    `<option value="${escapeHtml(ax)}" ${(draft.axis || ch?.axis || 'Cultura del Agua') === ax ? 'selected' : ''}>${escapeHtml(ax)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="editor-grid-2">
            <div>
              <label class="field-label" for="ed-title">Título *</label>
              <input id="ed-title" type="text" class="field-input" value="${escapeHtml(draft.title ?? ch?.title ?? '')}" required />
            </div>
            <div>
              <label class="field-label" for="ed-subarea">Subtema / Contenido</label>
              <input id="ed-subarea" type="text" class="field-input" value="${escapeHtml(draft.subArea ?? ch?.subArea ?? '')}" />
            </div>
          </div>

          <div>
            <label class="field-label" for="ed-story">Contexto narrativo</label>
            <textarea id="ed-story" class="field-textarea">${escapeHtml(draft.storyContext ?? ch?.storyContext ?? '')}</textarea>
          </div>
          <div>
            <label class="field-label" for="ed-question">
              ${currentType === 'complete' ? 'Pregunta / Frase con espacio _____ *' : currentType === 'true_false' ? 'Afirmación (para evaluar como Verdadera o Falsa) *' : 'Pregunta / Consigna *'}
            </label>
            <textarea id="ed-question" class="field-textarea" required>${escapeHtml(draft.question ?? ch?.question ?? '')}</textarea>
          </div>

          ${answersSectionHtml}

          <div class="editor-grid-2">
            <div>
              <label class="field-label" for="ed-hint">Pista formativa ("Ventana para aprender")</label>
              <textarea id="ed-hint" class="field-textarea">${escapeHtml(draft.learningWindowHint ?? ch?.learningWindowHint ?? '')}</textarea>
            </div>
            <div>
              <label class="field-label" for="ed-celebration">Mensaje de celebración</label>
              <textarea id="ed-celebration" class="field-textarea">${escapeHtml(draft.celebrationNote ?? ch?.celebrationNote ?? '')}</textarea>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn btn-outline" id="ed-cancel">Cancelar</button>
            <button type="submit" class="btn btn-primary">${isNew ? '+ Agregar Consigna' : 'Guardar Cambios'}</button>
          </div>
        </form>
      </div>
    </div>`;
}

function bindTeacherEvents(container, onBack, filteredEvents) {
  const rerender = () => renderTeacherPanel(container, onBack);

  const lockPanel = () => {
    ui.unlocked = false;
    ui.pinInput = '';
    ui.pinError = '';
    ui.showPinText = false;
    ui.showScriptModal = false;
    ui.editorChallenge = undefined;
    ui.editorType = 'multiple_choice';
    ui.editorDraft = null;
    ui.editorError = '';
  };

  container.querySelector('#tp-back')?.addEventListener('click', () => {
    lockPanel();
    onBack();
  });
  container.querySelector('#tp-lock')?.addEventListener('click', () => {
    lockPanel();
    renderTeacherGate(container, onBack);
  });
  container.querySelector('#tp-open-script')?.addEventListener('click', () => {
    ui.showScriptModal = true;
    rerender();
  });
  container.querySelector('#tp-script-close')?.addEventListener('click', () => {
    ui.showScriptModal = false;
    rerender();
  });
  container.querySelector('#tp-script-copy')?.addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      e.currentTarget.textContent = '✔ ¡Copiado!';
    } catch {
      e.currentTarget.textContent = 'Copiá manualmente';
    }
  });

  container.querySelector('#tp-export-csv')?.addEventListener('click', () => {
    const csv = exportProgressCsv(filteredEvents);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progreso_oasis_mendoza_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  container.querySelectorAll('[data-tp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tab = btn.getAttribute('data-tp-tab');
      rerender();
    });
  });

  // Tracking handlers
  container.querySelectorAll('[data-tp-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.gradeFilter = btn.getAttribute('data-tp-grade');
      rerender();
    });
  });

  container.querySelector('#tp-search')?.addEventListener('input', (e) => {
    ui.searchQuery = e.target.value;
    rerender();
    const el = container.querySelector('#tp-search');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });

  container.querySelector('#tp-url-input')?.addEventListener('change', (e) => {
    updateScriptUrl(e.target.value);
  });

  container.querySelector('#tp-restore-url')?.addEventListener('click', () => {
    updateScriptUrl(DEFAULT_APPS_SCRIPT_URL);
    ui.syncMessage = 'Se restauró la URL configurada por defecto.';
    rerender();
  });

  container.querySelector('#tp-push')?.addEventListener('click', async () => {
    const input = container.querySelector('#tp-url-input');
    const url = (input?.value || state.scriptUrl).trim();
    updateScriptUrl(url);
    ui.isSyncing = true;
    ui.syncMessage = '';
    rerender();
    const res = await syncEventsToGoogleSheets(url, state.events);
    if (res.syncedIds.length > 0) markEventsSynced(res.syncedIds);
    ui.isSyncing = false;
    ui.syncMessage = res.message;
    rerender();
  });

  container.querySelector('#tp-pull')?.addEventListener('click', async () => {
    const input = container.querySelector('#tp-url-input');
    const url = (input?.value || state.scriptUrl).trim();
    updateScriptUrl(url);
    ui.isSyncing = true;
    ui.syncMessage = '';
    rerender();
    const res = await fetchEventsFromGoogleSheets(url);
    if (res.ok) mergeRemoteEvents(res.events);
    ui.isSyncing = false;
    ui.syncMessage = res.message;
    rerender();
  });

  container.querySelector('#tp-clear-ask')?.addEventListener('click', () => {
    ui.confirmClearLocal = true;
    rerender();
  });
  container.querySelector('#tp-clear-no')?.addEventListener('click', () => {
    ui.confirmClearLocal = false;
    rerender();
  });
  container.querySelector('#tp-clear-yes')?.addEventListener('click', () => {
    clearLocalEvents();
    ui.confirmClearLocal = false;
    ui.syncMessage = 'Se limpiaron los registros locales de este navegador.';
    rerender();
  });

  // Bank CRUD handlers
  container.querySelectorAll('[data-bk-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.bankGrade = btn.getAttribute('data-bk-grade');
      ui.bankLimit = 30;
      if (ui.bankGrade !== 'all') {
        const valid = getAreasForGrade(Number(ui.bankGrade));
        if (ui.bankArea !== 'all' && !valid.includes(ui.bankArea)) ui.bankArea = 'all';
      }
      rerender();
    });
  });

  container.querySelector('#bk-area')?.addEventListener('change', (e) => {
    ui.bankArea = e.target.value;
    ui.bankLimit = 30;
    rerender();
  });

  container.querySelector('#bk-search')?.addEventListener('input', (e) => {
    ui.bankSearch = e.target.value;
    ui.bankLimit = 30;
    rerender();
    const el = container.querySelector('#bk-search');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });

  container.querySelector('#bk-more')?.addEventListener('click', () => {
    ui.bankLimit += 30;
    rerender();
  });

  container.querySelector('#bk-add')?.addEventListener('click', () => {
    ui.editorError = '';
    ui.editorChallenge = null;
    ui.editorType = 'multiple_choice';
    ui.editorDraft = null;
    rerender();
  });

  container.querySelectorAll('[data-edit-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-id');
      const target = getActiveBank().find((c) => c.id === id) || null;
      ui.editorError = '';
      ui.editorChallenge = target;
      const resolvedType = target?.type || (target ? resolveActivityType(target) : 'multiple_choice');
      ui.editorType = ['multiple_choice', 'complete', 'match', 'order', 'true_false'].includes(resolvedType)
        ? resolvedType
        : 'multiple_choice';
      ui.editorDraft = null;
      rerender();
    });
  });

  container.querySelectorAll('[data-del-ask]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.confirmDeleteId = btn.getAttribute('data-del-ask');
      rerender();
    });
  });
  container.querySelectorAll('[data-del-no]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.confirmDeleteId = null;
      rerender();
    });
  });
  container.querySelectorAll('[data-del-yes]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-yes');
      deleteChallengeCustomization(id);
      ui.confirmDeleteId = null;
      ui.bankFeedback = 'Consigna eliminada del banco curricular activo.';
      rerender();
    });
  });

  container.querySelector('#bk-hide-fb')?.addEventListener('click', () => {
    ui.bankFeedback = '';
    rerender();
  });

  container.querySelector('#bk-reset-ask')?.addEventListener('click', () => {
    ui.confirmResetBank = true;
    rerender();
  });
  container.querySelector('#bk-reset-no')?.addEventListener('click', () => {
    ui.confirmResetBank = false;
    rerender();
  });
  container.querySelector('#bk-reset-yes')?.addEventListener('click', () => {
    resetCustomization();
    ui.confirmResetBank = false;
    ui.bankFeedback = 'Se restauró el banco original completo (460 consignas).';
    rerender();
  });

  container.querySelector('#bk-export')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.customization, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `consignas_personalizadas_mendoza_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    ui.bankFeedback = 'Personalizaciones exportadas en JSON.';
    rerender();
  });

  const fileInput = container.querySelector('#bk-file-input');
  container.querySelector('#bk-import')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.added) || typeof parsed.updated !== 'object' || !Array.isArray(parsed.deletedIds)) {
          ui.bankFeedback = 'El archivo JSON no tiene el formato válido.';
        } else {
          importCustomization({
            added: parsed.added,
            updated: parsed.updated || {},
            deletedIds: parsed.deletedIds,
          });
          ui.bankFeedback = `Importado: ${parsed.added.length} agregadas, ${Object.keys(parsed.updated || {}).length} modificadas, ${parsed.deletedIds.length} eliminadas.`;
        }
      } catch {
        ui.bankFeedback = 'No se pudo leer el archivo JSON.';
      }
      rerender();
    };
    reader.readAsText(file);
  });

  // Editor modal events
  const captureEditorDraft = () => ({
    grade: Number(container.querySelector('#ed-grade')?.value || 1),
    area: container.querySelector('#ed-area')?.value,
    island: container.querySelector('#ed-island')?.value,
    capacity: container.querySelector('#ed-cap')?.value,
    axis: container.querySelector('#ed-axis')?.value,
    sparksReward: Number(container.querySelector('#ed-sparks')?.value || 20),
    title: container.querySelector('#ed-title')?.value || '',
    subArea: container.querySelector('#ed-subarea')?.value || '',
    storyContext: container.querySelector('#ed-story')?.value || '',
    question: container.querySelector('#ed-question')?.value || '',
    learningWindowHint: container.querySelector('#ed-hint')?.value || '',
    celebrationNote: container.querySelector('#ed-celebration')?.value || '',
    correctIndex: Number(container.querySelector('input[name="ed-correct"]:checked')?.value || 0),
    options: [
      container.querySelector('#ed-opt-0')?.value || '',
      container.querySelector('#ed-opt-1')?.value || '',
      container.querySelector('#ed-opt-2')?.value || '',
    ],
    matchPairs: [0, 1, 2].map((i) => ({
      left: container.querySelector(`#ed-pair-left-${i}`)?.value || '',
      right: container.querySelector(`#ed-pair-right-${i}`)?.value || '',
    })),
  });

  container.querySelector('#ed-close')?.addEventListener('click', () => {
    ui.editorChallenge = undefined;
    ui.editorDraft = null;
    rerender();
  });
  container.querySelector('#ed-cancel')?.addEventListener('click', () => {
    ui.editorChallenge = undefined;
    ui.editorDraft = null;
    rerender();
  });
  container.querySelector('#ed-type')?.addEventListener('change', (e) => {
    const prevDraft = captureEditorDraft();
    ui.editorDraft = {
      ...prevDraft,
      options:
        ui.editorType !== 'true_false' && prevDraft.options.some(Boolean)
          ? prevDraft.options
          : ui.editorDraft?.options || ui.editorChallenge?.options || ['', '', ''],
      matchPairs:
        ui.editorType === 'match'
          ? prevDraft.matchPairs
          : ui.editorDraft?.matchPairs || ui.editorChallenge?.matchPairs || null,
    };
    ui.editorType = e.target.value;
    ui.editorError = '';
    rerender();
  });
  container.querySelector('#ed-grade')?.addEventListener('change', (e) => {
    const nextG = Number(e.target.value);
    const areaSel = container.querySelector('#ed-area');
    if (areaSel) {
      const nextAreas = getAreasForGrade(nextG);
      areaSel.innerHTML = nextAreas
        .map((a) => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`)
        .join('');
    }
  });

  container.querySelector('#ed-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const isNew = ui.editorChallenge === null;
    const type = container.querySelector('#ed-type')?.value || 'multiple_choice';
    const grade = Number(container.querySelector('#ed-grade').value);
    const title = container.querySelector('#ed-title').value.trim();
    const question = container.querySelector('#ed-question').value.trim();

    if (!title || !question) {
      ui.editorDraft = captureEditorDraft();
      ui.editorError = 'Completá el título y la consigna.';
      rerender();
      return;
    }

    let options = [];
    let correctIndex = 0;
    let matchPairs = undefined;

    if (type === 'true_false') {
      options = ['Verdadero', 'Falso'];
      const correctRadio = container.querySelector('input[name="ed-correct"]:checked');
      correctIndex = Number(correctRadio?.value) === 1 ? 1 : 0;
    } else if (type === 'match') {
      const pairs = [0, 1, 2]
        .map((i) => ({
          left: container.querySelector(`#ed-pair-left-${i}`)?.value.trim() || '',
          right: container.querySelector(`#ed-pair-right-${i}`)?.value.trim() || '',
        }))
        .filter((p) => p.left && p.right);
      if (pairs.length < 2) {
        ui.editorDraft = captureEditorDraft();
        ui.editorError = 'Completá al menos 2 parejas (concepto ↔ respuesta).';
        rerender();
        return;
      }
      matchPairs = pairs;
      options = pairs.map((p) => p.right);
      correctIndex = 0;
    } else {
      const opt0 = container.querySelector('#ed-opt-0')?.value.trim() || '';
      const opt1 = container.querySelector('#ed-opt-1')?.value.trim() || '';
      const opt2 = container.querySelector('#ed-opt-2')?.value.trim() || '';
      if (!opt0 || !opt1 || !opt2) {
        ui.editorDraft = captureEditorDraft();
        ui.editorError = 'Completá las 3 opciones de respuesta.';
        rerender();
        return;
      }
      options = [opt0, opt1, opt2];
      const correctRadio = container.querySelector('input[name="ed-correct"]:checked');
      correctIndex = Number(correctRadio?.value || 0);
    }

    const saved = {
      id:
        ui.editorChallenge?.id ||
        `custom_g${grade}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      grade,
      cycle: GRADE_CYCLE_MAP[grade].cycle,
      island: container.querySelector('#ed-island').value,
      area: container.querySelector('#ed-area').value,
      subArea: container.querySelector('#ed-subarea').value.trim() || 'Consigna personalizada',
      capacity: container.querySelector('#ed-cap').value,
      axis: container.querySelector('#ed-axis').value,
      title,
      storyContext:
        container.querySelector('#ed-story').value.trim() ||
        'Desafío preparado por tu docente para seguir aprendiendo en Mendoza.',
      question,
      options,
      correctIndex,
      ...(matchPairs ? { matchPairs } : {}),
      learningWindowHint:
        container.querySelector('#ed-hint').value.trim() ||
        'Ventana para aprender: Volvé a leer la consigna con calma junto a tu equipo.',
      celebrationNote:
        container.querySelector('#ed-celebration').value.trim() ||
        '¡Excelente resolución! Sumaste saberes para cuidar el Oasis.',
      sparksReward: Math.max(5, Math.min(100, Number(container.querySelector('#ed-sparks').value) || 20)),
      coopPrompt: ui.editorChallenge?.coopPrompt || 'Dialoguen entre los dos antes de elegir la respuesta.',
      visualCue: ui.editorChallenge?.visualCue,
    };

    saveChallengeCustomization(saved, isNew);
    ui.editorChallenge = undefined;
    ui.editorDraft = null;
    ui.editorType = 'multiple_choice';
    ui.bankFeedback = isNew
      ? `Se agregó la nueva consigna "${saved.title}" (${getActivityTypeMeta(type).badge}).`
      : `Se actualizaron los cambios de "${saved.title}".`;
    rerender();
  });
}
