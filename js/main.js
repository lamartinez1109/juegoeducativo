/**
 * Guardianes del Oasis Mágico · Versión 2.0 (HTML5 + CSS3 + JavaScript nativo)
 * Controlador principal de perfiles, menú, tutorial interactivo, controles táctiles,
 * álbum, cosméticos, minimapa, misiones y motor 3D.
 */
import {
  TUTORIAL_STEPS,
  shouldShowTouchControls,
} from './accessibility/accessibility-settings.js';
import { renderActiveModal } from './challenges.js';
import { SECRET_CHESTS } from './collectibles/chest-manager.js';
import { mountTouchControls } from './controls/touch-controls.js';
import {
  GRADE_CYCLE_MAP,
  getAreasForGrade,
  getChallengesForGrade,
  resolvePortalChallenge,
} from './data/curriculum-bank.js';
import {
  escapeHtml,
  exportProgressBackupJson,
  parseProgressBackupJson,
} from './game-save.js';
import {
  advanceTutorialIfKind,
  collectElementPickup,
  collectSparkPickup,
  completeTutorial,
  createProfile,
  getActiveBank,
  getCompletedChallengeIdsForActiveStudent,
  markIslandVisited,
  markNpcTalked,
  openSecretChest,
  popOldestBanner,
  removeProfile,
  resetAdventureProgress,
  restoreFullBackup,
  selectProfile,
  setCoopActive,
  startInteractiveTutorial,
  state,
  subscribe,
  updateAccessibilitySettings,
  updateProfile,
} from './game-state.js';
import { computeGuardianProgress } from './progression.js';
import { soundFx } from './sound-fx.js';
import {
  ISLAND_CHAPTERS,
  computeSessionGoal,
  getIslandRestorationLevel,
  getWorldRestorationStats,
} from './story.js';
import { renderTeacherPanel } from './teacher-panel.js';
import { World3DEngine } from './world-3d.js';
import {
  BRIDGES,
  ELEMENTS,
  ISLAND_SHORT_NAMES,
  ISLANDS,
  PORTAL_NODES,
  WORLD_BOUNDS,
  getIslandAt,
  getIslandById,
} from './world-config.js';

const worldCanvasHost = document.getElementById('world-canvas-host');
const screenMenu = document.getElementById('screen-menu');
const screenGame = document.getElementById('screen-game');
const screenTeacher = document.getElementById('screen-teacher');
const modalRoot = document.getElementById('modal-root');
const bannerRoot = document.getElementById('banner-root');

let worldEngine = null;
let touchHandle = null;
let confirmNewGame = false;
let confirmDeleteProfileId = null;
let showNewProfileForm = false;
let menuFeedback = '';
let menuModalMode = null; // null | 'profiles' | 'options'
let bannerTimer = null;

function closeMenuModal() {
  menuModalMode = null;
  confirmDeleteProfileId = null;
  confirmNewGame = false;
  showNewProfileForm = false;
  modalRoot.classList.add('hidden');
  modalRoot.innerHTML = '';
}

function setScreen(next) {
  state.screen = next;
  state.activeModal = null;
  state.activeChallengeData = null;
  state.activeNpcIsland = null;
  state.missingAreaInfo = null;
  closeMenuModal();

  const uses3D = next === 'MENU' || next === 'PLAYING';
  worldCanvasHost?.classList.toggle('hidden', !uses3D);
  screenMenu.classList.toggle('hidden', next !== 'MENU');
  screenGame.classList.toggle('hidden', next !== 'PLAYING');
  screenTeacher.classList.toggle('hidden', next !== 'TEACHER');

  if (next !== 'PLAYING') {
    touchHandle?.destroy();
    touchHandle = null;
  }

  if (!uses3D && worldEngine) {
    worldEngine.dispose();
    worldEngine = null;
  }

  if (next === 'MENU') {
    ensureWorld3D(true);
    renderMenu();
  }
  if (next === 'PLAYING') {
    renderGameShell();
    ensureWorld3D(false);
    mountOrUpdateTouch();
    if (!state.save.tutorialCompleted) {
      startInteractiveTutorial(false);
    }
    updateGameHud();
    renderTutorialOverlay();
  }
  if (next === 'TEACHER') {
    renderTeacherPanel(screenTeacher, () => setScreen('MENU'));
  }
}

/* ==========================================================================
   PANTALLA 1: MENÚ PRINCIPAL INMERSIVO (MUNDO 3D ANIMADO + GUARDIÁN HÉROE)
   ========================================================================== */
function buildOasisLogoSvg() {
  return `
    <svg class="hero-logo-mark" viewBox="0 0 96 96" role="img" aria-label="Emblema Guardianes del Oasis Mágico">
      <defs>
        <linearGradient id="om-badge-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0ea5e9" />
          <stop offset="52%" stop-color="#059669" />
          <stop offset="100%" stop-color="#064e3b" />
        </linearGradient>
        <linearGradient id="om-sun" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
        <linearGradient id="om-water" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc" />
          <stop offset="100%" stop-color="#0284c7" />
        </linearGradient>
      </defs>
      <!-- Marco hexagonal redondeado estilo insignia de aventura -->
      <path
        d="M48 6 L84 26 L84 70 L48 90 L12 70 L12 26 Z"
        fill="url(#om-badge-bg)"
        stroke="#fef08a"
        stroke-width="3.5"
        stroke-linejoin="round"
      />
      <!-- Sol andino brillante -->
      <circle cx="48" cy="34" r="13" fill="url(#om-sun)" />
      <!-- Picos de la Cordillera -->
      <path d="M18 61 L37 36 L48 49 L61 32 L78 61 Z" fill="#334155" opacity="0.92" />
      <path d="M37 36 L42.5 42.5 L38 44 L34 41 Z" fill="#f8fafc" />
      <path d="M61 32 L66.5 41 L61.5 43 L56.5 39 Z" fill="#f8fafc" />
      <!-- Acequia / Oasis luminoso -->
      <path
        d="M22 61 Q35 55 48 62 Q61 69 74 60 L69 72 Q48 82 27 72 Z"
        fill="url(#om-water)"
      />
      <!-- Gota / Estrella del Corazón del Oasis -->
      <path
        d="M48 46 L52 57 L62 60 L52 63 L48 74 L44 63 L34 60 L44 57 Z"
        fill="#fef08a"
        stroke="#064e3b"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </svg>`;
}

function renderMenu() {
  const bank = getActiveBank();
  const profile = state.save.profile;
  const activeGrade = Number(profile.grade) || 1;
  const gradeInfo = GRADE_CYCLE_MAP[activeGrade] || GRADE_CYCLE_MAP[1];
  const selectedChallenges = getChallengesForGrade(activeGrade, bank);
  const selectedAreas = getAreasForGrade(activeGrade);
  const worldStats = getWorldRestorationStats(state.save.completedPortalIds, PORTAL_NODES);
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  const lvInfo = computeGuardianProgress(state.save, doneCount);
  const hasProgress =
    state.hasExistingSave &&
    (state.save.sparks > 0 || state.save.completedPortalIds.length > 0 || doneCount > 0);

  screenMenu.innerHTML = `
    <header class="menu-top-edge">
      <div class="menu-top-spacer"></div>
      <button type="button" class="menu-teacher-link" id="btn-menu-teacher" aria-label="Abrir Panel Docente">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        <span>Panel Docente</span>
      </button>
    </header>

    <main class="menu-hero-stage">
      ${
        state.migratedNotice
          ? `<div class="menu-notice-inline">Tu partida anterior se migró a un perfil independiente con copia de respaldo.</div>`
          : ''
      }
      ${
        !state.storageOk
          ? `<div class="menu-notice-inline warn">El guardado local está limitado en este navegador. Podés descargar un respaldo desde Perfiles.</div>`
          : ''
      }

      <div class="hero-logo">
        ${buildOasisLogoSvg()}
        <div class="hero-logo-text">
          <h1 class="hero-logo-title">
            Guardianes del <span class="hero-logo-accent">Oasis Mágico</span>
          </h1>
        </div>
      </div>

      <p class="hero-tagline">
        Explorá cuatro islas flotantes de Mendoza, descubrí cofres secretos y devolvé la luz al Corazón del Oasis.
      </p>

      ${
        hasProgress
          ? `
          <div class="hero-profile-line">
            <span>Hola, ${escapeHtml(profile.studentName || 'Guardián')}</span>
            <span class="sep" aria-hidden="true">·</span>
            <span>Nivel ${lvInfo.level}</span>
            <span class="sep" aria-hidden="true">·</span>
            <span class="mono-num">${state.save.sparks} chispas</span>
            <span class="sep" aria-hidden="true">·</span>
            <span class="mono-num">${state.save.completedPortalIds.length}/${PORTAL_NODES.length} portales</span>
          </div>`
          : ''
      }

      <div class="grade-picker-block" role="group" aria-labelledby="grade-picker-heading">
        <span class="grade-picker-label" id="grade-picker-heading">¿En qué grado estás?</span>
        <div class="grade-ribbon">
          ${[1, 2, 3, 4, 5, 6, 7]
            .map(
              (g) => `
              <button
                type="button"
                class="grade-step-btn ${activeGrade === g ? 'active' : ''}"
                data-grade="${g}"
                aria-pressed="${activeGrade === g ? 'true' : 'false'}"
                aria-label="${g}° Grado"
              >${g}°</button>`
            )
            .join('')}
        </div>
        <div class="grade-picker-summary">
          <span>${escapeHtml(gradeInfo.label)}</span>
          <span class="sep" aria-hidden="true">·</span>
          <span>${gradeInfo.cycle}° Ciclo</span>
          <span class="sep" aria-hidden="true">·</span>
          <span>${escapeHtml(gradeInfo.ageLabel)}</span>
          <span class="sep" aria-hidden="true">·</span>
          <span>${selectedChallenges.length} desafíos en ${selectedAreas.length} áreas</span>
        </div>
      </div>

      <div class="hero-cta-row">
        <button type="button" class="btn-adventure-cta" id="btn-start-play">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.8-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
          <span>Comenzar aventura</span>
        </button>
      </div>

      ${menuFeedback ? `<div class="menu-toast-inline">${escapeHtml(menuFeedback)}</div>` : ''}

      <nav class="menu-secondary-bar" aria-label="Opciones del juego">
        <button type="button" class="menu-quiet-btn" id="btn-open-profiles">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Perfiles (${state.profiles.length})</span>
        </button>

        <button type="button" class="menu-quiet-btn" id="btn-open-options">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
          <span>Opciones</span>
        </button>

        ${
          worldStats.allRestored
            ? `<button type="button" class="menu-quiet-btn" id="btn-menu-diploma">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                  <path d="M4 22h16" />
                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
                <span>Ver Diploma</span>
              </button>`
            : ''
        }
      </nav>
    </main>

    <footer class="menu-bottom-edge">
      <span class="menu-world-caption">Oasis Esmeralda · Diques Flotantes · Desierto del Secano · Cordillera de Cristal</span>
    </footer>
  `;

  screenMenu.querySelector('#btn-menu-teacher')?.addEventListener('click', () => setScreen('TEACHER'));
  screenMenu.querySelector('#btn-start-play')?.addEventListener('click', () => {
    const cleanName = state.save.profile.studentName.trim() || 'Guardián Invitado';
    updateProfile({ studentName: cleanName });
    menuFeedback = '';
    state.toastMsg = `¡Bienvenido/a ${cleanName}! Movete con WASD, Flechas, Clic o Táctil · Varita [E]`;
    setScreen('PLAYING');
  });

  screenMenu.querySelectorAll('[data-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = Number(btn.getAttribute('data-grade'));
      const cycle = GRADE_CYCLE_MAP[g]?.cycle || 1;
      menuFeedback = '';
      updateProfile({ grade: g, cycle });
      renderMenu();
    });
  });

  screenMenu.querySelector('#btn-open-profiles')?.addEventListener('click', () => {
    menuModalMode = 'profiles';
    renderMenuModal();
  });

  screenMenu.querySelector('#btn-open-options')?.addEventListener('click', () => {
    menuModalMode = 'options';
    renderMenuModal();
  });

  screenMenu.querySelector('#btn-menu-diploma')?.addEventListener('click', () => {
    state.activeModal = 'finale';
    syncModal();
  });
}

function renderMenuModal() {
  if (!menuModalMode) {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    return;
  }

  const profile = state.save.profile;
  const savedDate = state.save.savedAt
    ? new Date(state.save.savedAt).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })
    : null;

  modalRoot.classList.remove('hidden');

  if (menuModalMode === 'profiles') {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="menu-modal-backdrop">
        <div class="modal-card modal-card-wide" role="dialog" aria-modal="true" aria-labelledby="pm-title">
          <div class="modal-header">
            <div>
              <h2 id="pm-title">Perfiles en este equipo (${state.profiles.length})</h2>
              <p style="font-size:0.82rem;color:#475569;margin-top:2px;">Cada estudiante guarda su partida, álbum y logros por separado.</p>
            </div>
            <button type="button" class="modal-close" id="menu-modal-close" aria-label="Cerrar">×</button>
          </div>
          <div class="modal-body">
            <div class="menu-modal-section">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <h3>Perfil activo</h3>
                <button type="button" class="btn btn-sky btn-sm" id="btn-toggle-new-profile">
                  ${showNewProfileForm ? 'Cancelar' : '+ Nuevo perfil'}
                </button>
              </div>
              <div class="menu-modal-grid2">
                <div>
                  <label class="field-label" for="pm-name">Nombre o apodo</label>
                  <input id="pm-name" type="text" class="field-input" value="${escapeHtml(profile.studentName)}" placeholder="Ej: Sofía M." />
                </div>
                <div>
                  <label class="field-label" for="pm-room">Escuela y División</label>
                  <input id="pm-room" type="text" class="field-input" value="${escapeHtml(profile.schoolRoom)}" placeholder="Ej: Esc. 1-045 · 3° A" />
                </div>
              </div>
              ${savedDate ? `<p style="font-size:0.76rem;color:#64748b;">Último guardado: ${escapeHtml(savedDate)}</p>` : ''}

              ${
                showNewProfileForm
                  ? `
                  <form class="new-profile-bar" id="new-profile-form">
                    <div>
                      <label class="field-label" for="np-name">Nombre o apodo</label>
                      <input id="np-name" type="text" class="field-input" style="min-height:38px;" placeholder="Ej: Mateo R." required />
                    </div>
                    <div>
                      <label class="field-label" for="np-room">Escuela / División</label>
                      <input id="np-room" type="text" class="field-input" style="min-height:38px;" placeholder="Ej: Esc. 1-045 · 3° A" />
                    </div>
                    <div>
                      <label class="field-label" for="np-grade">Grado</label>
                      <select id="np-grade" class="field-select" style="min-height:38px;">
                        ${[1, 2, 3, 4, 5, 6, 7].map((g) => `<option value="${g}" ${Number(profile.grade) === g ? 'selected' : ''}>${g}° Grado</option>`).join('')}
                      </select>
                    </div>
                    <button type="submit" class="btn btn-primary btn-sm" style="min-height:38px;">Crear</button>
                  </form>`
                  : ''
              }
            </div>

            <div class="menu-modal-section">
              <h3>Cambiar de perfil</h3>
              <div class="profiles-list">
                ${state.profiles
                  .map((p) => {
                    const active = p.id === state.save.profileId;
                    const isConfirm = confirmDeleteProfileId === p.id;
                    return `
                      <div class="profile-chip-card ${active ? 'active' : ''}" data-select-profile="${escapeHtml(p.id)}">
                        <div class="profile-chip-top">
                          <span class="profile-chip-name">${escapeHtml(p.studentName)}</span>
                          <span class="badge ${active ? 'badge-solid-emerald' : 'badge-slate'}">${p.grade}°</span>
                        </div>
                        <div class="profile-chip-meta">
                          <span>Nivel ${p.playerLevel || 1}</span>
                          <span>${p.sparks || 0} chispas</span>
                          <span>${escapeHtml(p.schoolRoom)}</span>
                        </div>
                        ${
                          state.profiles.length > 1
                            ? `<div class="profile-chip-actions">
                                ${
                                  isConfirm
                                    ? `<span style="font-size:0.7rem;font-weight:700;color:#be123c;">¿Borrar?</span>
                                       <button type="button" class="btn btn-danger-solid btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" data-del-prof-yes="${escapeHtml(p.id)}">Sí</button>
                                       <button type="button" class="btn btn-soft btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" data-del-prof-no="1">No</button>`
                                    : `<button type="button" class="btn btn-soft btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" data-del-prof-ask="${escapeHtml(p.id)}">Eliminar</button>`
                                }
                              </div>`
                            : ''
                        }
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>

            <div class="menu-modal-section">
              <h3>Respaldo y mantenimiento</h3>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <button type="button" class="btn btn-outline btn-sm" id="btn-export-save">Descargar respaldo JSON</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-import-save">Restaurar respaldo JSON</button>
                <input type="file" id="menu-import-file" accept="application/json" class="hidden" />
                ${
                  !confirmNewGame
                    ? `<button type="button" class="btn btn-danger btn-sm" id="btn-reset-ask">Reiniciar este perfil</button>`
                    : `<span class="inline-confirm" style="display:inline-flex;align-items:center;gap:6px;font-size:0.8rem;font-weight:700;color:#be123c;">
                        <span>¿Reiniciar progreso?</span>
                        <button type="button" class="btn btn-danger-solid btn-sm" id="btn-reset-yes">Sí, reiniciar</button>
                        <button type="button" class="btn btn-soft btn-sm" id="btn-reset-no">Cancelar</button>
                      </span>`
                }
              </div>
            </div>
          </div>
        </div>
      </div>`;

    modalRoot.querySelector('#pm-name')?.addEventListener('input', (e) => {
      state.save.profile.studentName = e.target.value;
      updateProfile({ studentName: e.target.value });
      renderMenu();
    });
    modalRoot.querySelector('#pm-room')?.addEventListener('input', (e) => {
      state.save.profile.schoolRoom = e.target.value;
      updateProfile({ schoolRoom: e.target.value });
    });
    modalRoot.querySelector('#btn-toggle-new-profile')?.addEventListener('click', () => {
      showNewProfileForm = !showNewProfileForm;
      renderMenuModal();
    });
    modalRoot.querySelector('#new-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nm = modalRoot.querySelector('#np-name')?.value?.trim();
      const rm = modalRoot.querySelector('#np-room')?.value?.trim();
      const gr = Number(modalRoot.querySelector('#np-grade')?.value || 1);
      createProfile({ studentName: nm || 'Guardián Invitado', schoolRoom: rm, grade: gr });
      showNewProfileForm = false;
      menuFeedback = `Perfil "${nm || 'Guardián Invitado'}" (${gr}° Grado) creado.`;
      renderMenu();
      renderMenuModal();
    });
    modalRoot.querySelectorAll('[data-select-profile]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const pid = card.getAttribute('data-select-profile');
        if (pid && pid !== state.save.profileId) {
          selectProfile(pid);
          confirmDeleteProfileId = null;
          menuFeedback = '';
          renderMenu();
          renderMenuModal();
        }
      });
    });
    modalRoot.querySelectorAll('[data-del-prof-ask]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        confirmDeleteProfileId = btn.getAttribute('data-del-prof-ask');
        renderMenuModal();
      });
    });
    modalRoot.querySelectorAll('[data-del-prof-no]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        confirmDeleteProfileId = null;
        renderMenuModal();
      });
    });
    modalRoot.querySelectorAll('[data-del-prof-yes]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.getAttribute('data-del-prof-yes');
        removeProfile(pid);
        confirmDeleteProfileId = null;
        menuFeedback = 'Perfil eliminado de este equipo.';
        renderMenu();
        renderMenuModal();
      });
    });
    modalRoot.querySelector('#btn-export-save')?.addEventListener('click', () => {
      const json = exportProgressBackupJson(state.save, state.events);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo_guardianes_oasis_v2_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      menuFeedback = 'Respaldo JSON descargado.';
      closeMenuModal();
      renderMenu();
    });
    const importInput = modalRoot.querySelector('#menu-import-file');
    modalRoot.querySelector('#btn-import-save')?.addEventListener('click', () => importInput?.click());
    importInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const { saveData, events } = parseProgressBackupJson(reader.result);
          restoreFullBackup(saveData, events);
          menuFeedback = 'Progreso restaurado correctamente desde el archivo JSON.';
        } catch {
          menuFeedback = 'El archivo seleccionado no es un respaldo válido.';
        }
        closeMenuModal();
        renderMenu();
      };
      reader.readAsText(file);
    });
    modalRoot.querySelector('#btn-reset-ask')?.addEventListener('click', () => {
      confirmNewGame = true;
      renderMenuModal();
    });
    modalRoot.querySelector('#btn-reset-no')?.addEventListener('click', () => {
      confirmNewGame = false;
      renderMenuModal();
    });
    modalRoot.querySelector('#btn-reset-yes')?.addEventListener('click', () => {
      resetAdventureProgress();
      confirmNewGame = false;
      menuFeedback = 'Se reinició este perfil (tu nombre y grado se conservaron).';
      closeMenuModal();
      renderMenu();
    });
  } else if (menuModalMode === 'options') {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="menu-modal-backdrop">
        <div class="modal-card modal-card-sm" role="dialog" aria-modal="true" aria-labelledby="opt-title">
          <div class="modal-header">
            <h2 id="opt-title">Opciones y controles</h2>
            <button type="button" class="modal-close" id="menu-modal-close" aria-label="Cerrar">×</button>
          </div>
          <div class="modal-body">
            <div class="menu-modal-section">
              <h3>Accesibilidad</h3>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button type="button" class="btn ${state.globalSettings.ttsEnabled ? 'btn-sky' : 'btn-outline'} btn-sm" id="menu-tts-toggle">
                  Lectura en voz alta: ${state.globalSettings.ttsEnabled ? 'Sí' : 'No'}
                </button>
                <button type="button" class="btn ${state.globalSettings.touchMode === 'on' ? 'btn-primary' : 'btn-outline'} btn-sm" id="menu-touch-toggle">
                  Controles táctiles: ${state.globalSettings.touchMode === 'on' ? 'Siempre' : state.globalSettings.touchMode === 'off' ? 'No' : 'Auto'}
                </button>
                <button type="button" class="btn ${state.globalSettings.highContrast ? 'btn-dark' : 'btn-outline'} btn-sm" id="menu-contrast-toggle">
                  Contraste: ${state.globalSettings.highContrast ? 'Alto' : 'Normal'}
                </button>
              </div>
            </div>

            <div class="menu-modal-section">
              <h3>Cómo jugar</h3>
              <div class="menu-controls-list">
                <div class="control-item">
                  <span class="control-who p1">Jugador 1</span>
                  <span class="control-desc">WASD / Flechas / Clic · Saltar: <strong>Espacio</strong> · Portal/Varita: <strong>E</strong> · Rescate: <strong>R</strong></span>
                </div>
                <div class="control-item">
                  <span class="control-who p2">Jugador 2</span>
                  <span class="control-desc">Sumar/Salir: <strong>ENTER</strong> · Flechas · Saltar: <strong>M</strong> · Aura: <strong>K</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    modalRoot.querySelector('#menu-tts-toggle')?.addEventListener('click', () => {
      updateAccessibilitySettings({ ttsEnabled: !state.globalSettings.ttsEnabled });
      renderMenuModal();
    });
    modalRoot.querySelector('#menu-touch-toggle')?.addEventListener('click', () => {
      const order = ['auto', 'on', 'off'];
      const next = order[(order.indexOf(state.globalSettings.touchMode) + 1) % order.length];
      updateAccessibilitySettings({ touchMode: next });
      renderMenuModal();
    });
    modalRoot.querySelector('#menu-contrast-toggle')?.addEventListener('click', () => {
      updateAccessibilitySettings({ highContrast: !state.globalSettings.highContrast });
      renderMenuModal();
    });
  }

  modalRoot.querySelector('#menu-modal-close')?.addEventListener('click', closeMenuModal);
  modalRoot.querySelector('#menu-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'menu-modal-backdrop') closeMenuModal();
  });
}

/* ==========================================================================
   PANTALLA 2: MUNDO ABIERTO 3D + HUD + MINIMAPA + TUTORIAL + TÁCTIL
   ========================================================================== */
function renderGameShell() {
  screenGame.innerHTML = `
    <div id="nearby-portal-box" class="nearby-portal-prompt hidden"></div>
    <div id="hud-top-left" class="hud-top-left"></div>
    <div id="tutorial-root"></div>
    <aside id="hud-minimap" class="hud-minimap" aria-label="Mapa en miniatura"></aside>
    <button type="button" id="hud-quest-card" class="hud-quest-card" aria-label="Abrir misiones y logros"></button>
    <div id="touch-controls-root" class="touch-controls-root"></div>
    <div id="hud-bottom-wrap" class="hud-bottom-wrap"></div>
    <div id="context-lost-box" class="context-lost-overlay hidden">
      <div class="context-lost-card">
        <h3>Restaurando gráficos 3D del Oasis...</h3>
        <p style="font-size:0.8rem;color:#64748b;margin-top:6px;">Tu progreso está a salvo en este equipo.</p>
      </div>
    </div>`;

  screenGame.querySelector('#hud-quest-card')?.addEventListener('click', () => {
    const goal = computeSessionGoal(state.save, state.sessionChallengesDone, PORTAL_NODES);
    state.activeModal = goal.actionType === 'finale' ? 'finale' : 'quests';
    syncModal();
  });
}

function mountOrUpdateTouch() {
  const root = screenGame.querySelector('#touch-controls-root');
  if (!root) return;
  touchHandle?.destroy();
  touchHandle = null;
  if (state.activeModal !== null) return;
  if (!shouldShowTouchControls(state.globalSettings.touchMode)) return;

  touchHandle = mountTouchControls(root, {
    onMove: (x, y) => worldEngine?.setTouchMoveVector(x, y),
    onJump: () => worldEngine?.triggerJump(),
    onInteract: () => worldEngine?.handleInteract('p1'),
    onWand: () => {
      advanceTutorialIfKind('wand');
      state.activeModal = 'alchemy';
      syncModal();
    },
  });
}

function renderTutorialOverlay() {
  const root = screenGame.querySelector('#tutorial-root');
  if (!root) return;
  if (!state.tutorialActive || state.activeModal !== null) {
    root.innerHTML = '';
    return;
  }
  const step = TUTORIAL_STEPS[state.tutorialStepIdx];
  if (!step) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = `
    <div class="tutorial-toast-card" role="status" aria-live="polite">
      <div class="tutorial-head">
        <span class="tutorial-kicker">Tutorial interactivo · ${state.tutorialStepIdx + 1}/${TUTORIAL_STEPS.length}</span>
        <button type="button" class="btn btn-soft btn-sm" id="tut-skip" style="min-height:24px;padding:1px 8px;font-size:0.7rem;">Omitir</button>
      </div>
      <div class="tutorial-title">${escapeHtml(step.title)}</div>
      <p class="tutorial-text">${escapeHtml(step.text)}</p>
      <div class="tutorial-actions">
        <span style="font-size:0.7rem;color:#64748b;">Realizá la acción para avanzar</span>
        ${
          step.kind === 'manual'
            ? `<button type="button" class="btn btn-primary btn-sm" id="tut-next">${escapeHtml(step.actionLabel || 'Siguiente')}</button>`
            : `<button type="button" class="btn btn-outline btn-sm" id="tut-next">Siguiente →</button>`
        }
      </div>
    </div>`;

  root.querySelector('#tut-skip')?.addEventListener('click', () => {
    completeTutorial();
    renderTutorialOverlay();
  });
  root.querySelector('#tut-next')?.addEventListener('click', () => {
    state.tutorialStepIdx += 1;
    if (state.tutorialStepIdx >= TUTORIAL_STEPS.length) {
      completeTutorial();
    }
    renderTutorialOverlay();
  });
}

function ensureWorld3D(menuMode) {
  if (!worldCanvasHost) return;
  if (worldEngine) {
    worldEngine.setMenuMode(menuMode);
    worldEngine.handleResize();
    return;
  }

  try {
    worldEngine = new World3DEngine(worldCanvasHost, {
      getSnapshot: () => ({
        menuMode: state.screen === 'MENU',
        paused: state.activeModal !== null,
        coopActive: state.coopActive,
        cameraOverview: state.cameraOverview,
        craftedTools: state.save.craftedTools,
        collectedElementIds: state.save.collectedElementIds,
        collectedSparkIds: state.save.collectedSparkIds,
        completedPortalIds: state.save.completedPortalIds,
        openedChestIds: state.save.openedChestIds,
        equippedCosmetics: state.save.equippedCosmetics,
        currentIslandId: state.currentIslandId,
      }),
    onMoved: () => advanceTutorialIfKind('move'),
    onJumped: () => advanceTutorialIfKind('jump'),
    onToggleCoop: (active) => {
      setCoopActive(active);
      updateGameHud();
    },
    onCollectElement: (id, el, name) => {
      collectElementPickup(id, el, name);
      updateGameHud();
    },
    onCollectSpark: (id) => {
      collectSparkPickup(id);
      updateGameHud();
    },
    onOpenChest: (chest) => {
      openSecretChest(chest);
      updateGameHud();
    },
    onOpenPortal: (portal, islandId, portalIdx) => {
      advanceTutorialIfKind('portal_or_npc');
      const doneIds = getCompletedChallengeIdsForActiveStudent();
      const result = resolvePortalChallenge(
        state.save.profile.grade,
        islandId,
        portalIdx,
        doneIds,
        getActiveBank(),
        portal?.areaHint || null
      );
      if (result && result.missingArea) {
        state.missingAreaInfo = {
          portalLabel: portal?.label || 'Portal',
          expectedArea: result.expectedArea,
          grade: result.grade,
        };
        state.activeModal = 'missing_area';
      } else {
        state.activeChallengeData = { portal, challenge: result };
        state.activeModal = 'challenge';
      }
      syncModal();
    },
    onOpenAlchemy: () => {
      advanceTutorialIfKind('wand');
      state.activeModal = 'alchemy';
      syncModal();
    },
    onNpcTalk: (island) => {
      markNpcTalked(island.id);
      state.activeNpcIsland = island;
      state.activeModal = 'npc';
      syncModal();
    },
    onIslandChange: (island) => {
      const chap = ISLAND_CHAPTERS[island.id];
      markIslandVisited(
        island.id,
        island.name,
        chap ? chap.arrivalLine : island.subtitle
      );
      updateGameHud();
    },
    onPlayerMove: (pos) => {
      state.playerPos = pos;
      updateMinimap();
    },
    onNearbyPortal: (label) => {
      state.nearbyPortalLabel = label;
      const box = screenGame.querySelector('#nearby-portal-box');
      if (!box) return;
      if (label) {
        box.textContent = label;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    },
    onToast: (msg) => {
      state.toastMsg = msg;
      updateBottomDock();
    },
      onContextLost: (lost) => {
        screenGame.querySelector('#context-lost-box')?.classList.toggle('hidden', !lost);
      },
    });
  } catch (err) {
    // Respaldo visual: si WebGL no está disponible, se mantiene el fondo celeste-andino CSS
    console.warn('No se pudo iniciar la escena 3D WebGL:', err);
    worldEngine = null;
  }
}

function updateGameHud() {
  if (state.screen !== 'PLAYING') return;
  const topLeft = screenGame.querySelector('#hud-top-left');
  if (topLeft) {
    const island = getIslandById(state.currentIslandId);
    const doneIds = getCompletedChallengeIdsForActiveStudent();
    const totalGrade = getChallengesForGrade(state.save.profile.grade, getActiveBank()).length;
    const lvInfo = computeGuardianProgress(state.save, doneIds.length);
    topLeft.innerHTML = `
      <button type="button" class="btn btn-soft btn-sm" id="hud-home" style="min-height:36px;">← Menú</button>
      <div class="hud-player-meta">
        <div class="hud-player-title">
          <span>${escapeHtml(state.save.profile.studentName || 'Guardián')} · Nv.${lvInfo.level}</span>
          <span class="badge badge-emerald">${escapeHtml(island.name)}</span>
        </div>
        <div class="hud-player-sub">
          <span>Portales <strong class="mono-num">${state.save.completedPortalIds.length}/${PORTAL_NODES.length}</strong></span>
          <span>Chispas <strong class="mono-num" style="color:#b45309;">${state.save.sparks}</strong></span>
          <span>Cofres <strong class="mono-num">${state.save.openedChestIds.length}/6</strong></span>
        </div>
      </div>
      <button type="button" class="btn btn-soft btn-sm" id="hud-mute" style="min-height:36px;padding:0 9px;" aria-label="Sonido">${state.muted ? '🔇' : '🔊'}</button>
      <button type="button" class="btn btn-soft btn-sm" id="hud-help" style="min-height:36px;padding:0 9px;" title="Volver a ver tutorial">?</button>
      <button type="button" class="btn btn-primary btn-sm" id="hud-areas" style="min-height:36px;">📚 Áreas (${doneIds.length}/${totalGrade})</button>
      <button type="button" class="btn btn-sky btn-sm" id="hud-collection" style="min-height:36px;">📖 Álbum</button>
      <button type="button" class="btn btn-amber btn-sm" id="hud-quests" style="min-height:36px;">🧭 Misiones</button>
      <button type="button" class="btn btn-dark btn-sm" id="hud-teacher" style="min-height:36px;">Docente</button>`;

    topLeft.querySelector('#hud-home')?.addEventListener('click', () => setScreen('MENU'));
    topLeft.querySelector('#hud-mute')?.addEventListener('click', () => {
      state.muted = !state.muted;
      soundFx.muted = state.muted;
      updateGameHud();
    });
    topLeft.querySelector('#hud-help')?.addEventListener('click', () => {
      startInteractiveTutorial(true);
      renderTutorialOverlay();
    });
    topLeft.querySelector('#hud-areas')?.addEventListener('click', () => {
      state.activeModal = 'areas';
      syncModal();
    });
    topLeft.querySelector('#hud-collection')?.addEventListener('click', () => {
      state.activeModal = 'collection';
      syncModal();
    });
    topLeft.querySelector('#hud-quests')?.addEventListener('click', () => {
      state.activeModal = 'quests';
      syncModal();
    });
    topLeft.querySelector('#hud-teacher')?.addEventListener('click', () => setScreen('TEACHER'));
  }

  updateMinimap();
  updateQuestWidget();
  updateBottomDock();
}

function updateQuestWidget() {
  const card = screenGame.querySelector('#hud-quest-card');
  if (!card) return;
  const goal = computeSessionGoal(state.save, state.sessionChallengesDone, PORTAL_NODES);
  card.innerHTML = `
    <div class="hud-quest-kicker">${goal.done ? '✓ Meta lograda' : 'Objetivo de hoy'}</div>
    <div class="hud-quest-title">${escapeHtml(goal.title)}</div>
    <div class="hud-quest-progress">
      <div class="progress-track" style="height:6px;flex:1;">
        <div class="progress-fill ${goal.done ? '' : 'progress-fill-amber'}" style="width:${goal.pct}%;"></div>
      </div>
      <span class="mono-num">${goal.current}/${goal.target}</span>
    </div>`;
}

function updateMinimap() {
  const el = screenGame.querySelector('#hud-minimap');
  if (!el) return;
  const activeIsl = getIslandById(state.currentIslandId);
  const onIsl = Boolean(getIslandAt(state.playerPos.x, state.playerPos.z));
  const siteLabel = onIsl ? activeIsl.name : 'Cruzando puente';
  const worldStats = getWorldRestorationStats(state.save.completedPortalIds, PORTAL_NODES);

  el.innerHTML = `
    <div class="minimap-head">
      <span class="minimap-title">Mapa · <strong class="mono-num">${worldStats.pct}%</strong> vida</span>
      <button type="button" class="minimap-toggle" id="mm-toggle" aria-label="Minimizar mapa">
        ${state.minimapCollapsed ? '▾' : '▴'}
      </button>
    </div>
    ${
      state.minimapCollapsed
        ? `<div class="minimap-foot"><span>${escapeHtml(siteLabel)}</span></div>`
        : `
        <div class="minimap-svg-wrap">
          <svg viewBox="${WORLD_BOUNDS.minX} ${WORLD_BOUNDS.minZ} ${WORLD_BOUNDS.maxX} ${WORLD_BOUNDS.maxZ}" role="img" aria-label="Ubicación: ${escapeHtml(siteLabel)}">
            <rect x="0" y="0" width="${WORLD_BOUNDS.maxX}" height="${WORLD_BOUNDS.maxZ}" fill="#E0F2FE" />
            ${BRIDGES.map((br) => {
              const unlocked = !br.requiredTool || state.save.craftedTools.includes(br.requiredTool);
              return `<line x1="${br.x1}" y1="${br.y1}" x2="${br.x2}" y2="${br.y2}" stroke="${unlocked ? '#0284C7' : '#94A3B8'}" stroke-width="${unlocked ? 1.5 : 0.9}" ${unlocked ? '' : 'stroke-dasharray="1.4 1.2"'} stroke-linecap="round" />`;
            }).join('')}
            ${ISLANDS.map((isl) => {
              const cur = onIsl && isl.id === activeIsl.id;
              const lvl = getIslandRestorationLevel(isl.id, state.save.completedPortalIds, PORTAL_NODES);
              return `
                ${cur ? `<rect x="${isl.x - 0.6}" y="${isl.y - 0.6}" width="${isl.width + 1.2}" height="${isl.height + 1.2}" rx="1.8" fill="none" stroke="#E11D48" stroke-width="0.75" />` : lvl >= 3 ? `<rect x="${isl.x - 0.4}" y="${isl.y - 0.4}" width="${isl.width + 0.8}" height="${isl.height + 0.8}" rx="1.6" fill="none" stroke="#059669" stroke-width="0.6" />` : ''}
                <rect x="${isl.x}" y="${isl.y}" width="${isl.width}" height="${isl.height}" rx="1.4" fill="${isl.topColor}" stroke="${isl.edgeDark}" stroke-width="0.55" fill-opacity="${0.72 + lvl * 0.09}" />
                <text x="${isl.x + isl.width * 0.5}" y="${isl.y + 2.4}" text-anchor="middle" font-size="2.2" font-weight="800" fill="#0F172A">${ISLAND_SHORT_NAMES[isl.id]} ${lvl >= 3 ? '★' : ''}</text>`;
            }).join('')}
            ${SECRET_CHESTS.map((ch) => {
              const opened = state.save.openedChestIds.includes(ch.id);
              if (opened) return '';
              return `<rect x="${ch.x - 0.6}" y="${ch.y - 0.6}" width="1.2" height="1.2" rx="0.2" transform="rotate(45 ${ch.x} ${ch.y})" fill="#F59E0B" stroke="#78350F" stroke-width="0.25" />`;
            }).join('')}
            ${PORTAL_NODES.map((n) => {
              const done = state.save.completedPortalIds.includes(n.id);
              return `<circle cx="${n.x}" cy="${n.y}" r="0.95" fill="${done ? '#10B981' : '#F59E0B'}" stroke="#FFFFFF" stroke-width="0.35" />`;
            }).join('')}
            ${
              state.coopActive && state.playerPos.p2x !== undefined
                ? `<circle cx="${state.playerPos.p2x}" cy="${state.playerPos.p2z}" r="1.15" fill="#F59E0B" stroke="#FFFFFF" stroke-width="0.45" />`
                : ''
            }
            <g transform="translate(${state.playerPos.x}, ${state.playerPos.z})">
              <circle cx="0" cy="0" r="2.5" fill="#E11D48" fill-opacity="0.22" />
              <circle cx="0" cy="0" r="1.4" fill="#E11D48" stroke="#FFFFFF" stroke-width="0.55" />
              <path d="M 0 -4.2 C -1.35 -4.2 -2.2 -3.1 -2.2 -1.95 C -2.2 -0.65 0 0.35 0 0.35 C 0 0.35 2.2 -0.65 2.2 -1.95 C 2.2 -3.1 1.35 -4.2 0 -4.2 Z" fill="#E11D48" stroke="#FFFFFF" stroke-width="0.45" />
              <circle cx="0" cy="-2.1" r="0.7" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
        <div class="minimap-foot">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(siteLabel)}</span>
          <span class="minimap-here">Estás aquí</span>
        </div>`
    }`;

  el.querySelector('#mm-toggle')?.addEventListener('click', () => {
    state.minimapCollapsed = !state.minimapCollapsed;
    updateMinimap();
  });
}

function updateBottomDock() {
  const wrap = screenGame.querySelector('#hud-bottom-wrap');
  if (!wrap) return;
  const inv = state.save.inventory;

  wrap.innerHTML = `
    <button type="button" class="dock-toggle" id="dock-toggle-btn">
      ${state.dockCollapsed ? '▴ Mostrar controles' : '▾ Ocultar controles'}
    </button>
    ${
      state.dockCollapsed
        ? ''
        : `
        <div class="hud-dock">
          <div class="dock-top-row">
            <span class="dock-toast">📖 ${escapeHtml(state.toastMsg)}</span>
            <div class="dock-resources">
              ${Object.values(ELEMENTS)
                .map(
                  (el) => `
                <span class="res-chip" title="${escapeHtml(el.name)}">
                  <span class="res-dot" style="background:${el.color};"></span>
                  ${escapeHtml(el.shortName)} <span class="mono-num">${inv[el.id] || 0}</span>
                </span>`
                )
                .join('')}
            </div>
          </div>

          <div class="dock-actions">
            <div class="dock-actions-group">
              <button type="button" class="btn btn-amber btn-sm" id="dock-wand">🪄 Varita Alquímica [E]</button>
              <button type="button" class="btn btn-soft btn-sm" id="dock-jump">⬆ Saltar [Espacio]</button>
              <button type="button" class="btn ${state.cameraOverview ? 'btn-sky' : 'btn-soft'} btn-sm" id="dock-cam">
                👁 ${state.cameraOverview ? 'Seguir Guardián' : 'Vista Panorámica 3D'}
              </button>
              <button type="button" class="btn ${state.globalSettings.touchMode === 'on' ? 'btn-primary' : 'btn-soft'} btn-sm" id="dock-touch">
                📱 Táctil
              </button>
            </div>
            <div class="dock-actions-group">
              <button type="button" class="btn ${state.coopActive ? 'btn-amber' : 'btn-outline'} btn-sm" id="dock-coop">
                🤝 ${state.coopActive ? '2P Activo [ENTER]' : 'Sumar 2P [ENTER]'}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="dock-rescue">🛟 Rescate [R]</button>
            </div>
          </div>
        </div>`
    }`;

  wrap.querySelector('#dock-toggle-btn')?.addEventListener('click', () => {
    state.dockCollapsed = !state.dockCollapsed;
    updateBottomDock();
  });
  wrap.querySelector('#dock-wand')?.addEventListener('click', () => {
    advanceTutorialIfKind('wand');
    state.activeModal = 'alchemy';
    syncModal();
  });
  wrap.querySelector('#dock-jump')?.addEventListener('click', () => worldEngine?.triggerJump());
  wrap.querySelector('#dock-cam')?.addEventListener('click', () => {
    state.cameraOverview = !state.cameraOverview;
    updateBottomDock();
  });
  wrap.querySelector('#dock-touch')?.addEventListener('click', () => {
    const next = state.globalSettings.touchMode === 'on' ? 'off' : 'on';
    updateAccessibilitySettings({ touchMode: next });
    mountOrUpdateTouch();
    updateBottomDock();
  });
  wrap.querySelector('#dock-coop')?.addEventListener('click', () => {
    const next = !state.coopActive;
    setCoopActive(next);
    if (next) soundFx.coopJoin();
    state.toastMsg = next
      ? 'Modo Cooperativo 2P activo: J2 usa Flechas + M (saltar) + K (aura/portal).'
      : 'Modo 1 Jugador activo. Presioná ENTER para sumar a Jugador 2.';
    updateGameHud();
  });
  wrap.querySelector('#dock-rescue')?.addEventListener('click', () => worldEngine?.triggerRescue());
}

function syncModal() {
  renderActiveModal(modalRoot, () => {
    state.activeModal = null;
    state.activeChallengeData = null;
    state.activeNpcIsland = null;
    state.missingAreaInfo = null;
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    if (state.screen === 'PLAYING') {
      updateGameHud();
      mountOrUpdateTouch();
      renderTutorialOverlay();
    }
  });
  if (state.screen === 'PLAYING') {
    mountOrUpdateTouch();
    renderTutorialOverlay();
  }
}

function showNextBanner() {
  if (bannerTimer || state.bannerQueue.length === 0) return;
  const item = state.bannerQueue[0];
  bannerRoot.innerHTML = `<div class="reward-banner">🌟 ${escapeHtml(item.text)}</div>`;
  soundFx.quest();
  bannerTimer = window.setTimeout(() => {
    bannerRoot.innerHTML = '';
    bannerTimer = null;
    popOldestBanner();
    showNextBanner();
  }, 3200);
}

subscribe((reason) => {
  if (reason === 'banner') {
    showNextBanner();
  } else if (reason === 'tutorial') {
    if (state.screen === 'PLAYING') renderTutorialOverlay();
  } else if (reason === 'restoration' && state.lastRestorationEvent) {
    worldEngine?.triggerRestorationBurst(
      state.lastRestorationEvent.islandId,
      state.lastRestorationEvent.islandRestoredNow || state.lastRestorationEvent.allRestoredNow
    );
  } else if (reason === 'hud' && state.screen === 'PLAYING') {
    updateGameHud();
  }
});

// Arranque de la aplicación nativa 2.0
setScreen('MENU');
