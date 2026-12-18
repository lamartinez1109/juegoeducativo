/**
 * Ventanas modales nativas — Guardianes del Oasis Mágico 2.0:
 * - Motor modular de desafíos (6 formatos: Opción múltiple equilibrada, Relacionar,
 *   Ordenar, Completar, Clasificar y Laboratorio visual + opción simple accesible)
 * - Lectura en voz alta opcional (Web Speech API)
 * - Varita Alquímica del Saber
 * - Mazos por Área Curricular + aviso claro cuando un área no existe en el grado
 * - Álbum "Mi Colección Mágica" (16 fichas SVG) y Cosméticos del Guardián
 * - Historia, Misiones (incluye Herbario del Secano), Logros y Nivel del Guardián
 * - Diálogo evolutivo con NPC por capítulo
 * - Diploma / Ceremonia Final
 */
import { isSpeechSupported, speakText, stopSpeaking } from './accessibility/audio-reader.js';
import {
  getCompletePrompt,
  prepareActivitySession,
} from './activities/activity-engine.js';
import {
  getDirectionHint,
  getEncouragingRetryMessage,
  getSuccessHeadline,
} from './activities/activity-feedback.js';
import {
  validateClassification,
  validateCompleteChoice,
  validateMatchPair,
  validateMultipleChoice,
  validateOrderTop,
  validateVisualLab,
} from './activities/activity-validator.js';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_ITEMS,
  renderCollectionSvg,
} from './collectibles/collection-manager.js';
import {
  getAreasForGrade,
  getChallengesForGradeAndArea,
  getNextChallengeInArea,
} from './data/curriculum-bank.js';
import { escapeHtml } from './game-save.js';
import {
  craftToolRecipe,
  equipCosmetic,
  getActiveBank,
  getCompletedChallengeIdsForActiveStudent,
  getStudentDisplayName,
  recordChallengeCompletion,
  state,
} from './game-state.js';
import {
  COSMETIC_ITEMS,
  computeGuardianProgress,
} from './progression.js';
import { evaluateAchievements, evaluateQuests } from './quests.js';
import { syncEventsToGoogleSheets } from './sheets-sync.js';
import { soundFx } from './sound-fx.js';
import {
  ISLAND_CHAPTERS,
  buildDiplomaSvg,
  getIslandRestorationLevel,
  getWorldRestorationStats,
} from './story.js';
import { ALCHEMY_RECIPES, ELEMENTS, ISLANDS, PORTAL_NODES } from './world-config.js';

let selectedAlchemyEls = [];
let alchemyFeedback = '';
let collectionTab = 'album'; // 'album' | 'cosmetics'
let collectionCategory = 'all';

let challengeRuntime = {
  id: null,
  activityType: 'multiple_choice',
  meta: null,
  balancedOptions: [],
  simpleFallback: false,
  attempts: 0,
  hintsAuto: 0,
  hintsRequested: 0,
  hintLevel: 0,
  showHint: false,
  solved: false,
  sparksEarned: 0,
  isFirstTime: true,
  lastWrongOrigIdx: null,
  lastWrongText: '',
  rewardSummary: '',
  worldReactionText: '',
  allRestoredNow: false,
  // visual_lab
  labValue: 0,
  labSpec: null,
  // match
  matchData: null,
  selectedLeftId: null,
  matchedIds: [],
  wrongMatchMsg: '',
  // order
  orderItems: [],
  selectedTopOrigIdx: null,
  // classify
  classifyBuckets: {},
  // discovery clues
  discoveryCards: [],
  revealedCards: [],
};

const GUARDIAN_PORTRAITS = {
  oasis_esmeralda: {
    name: 'Don Mateo',
    role: 'Tomero del Oasis',
    tunic: '#059669',
    tunicShade: '#047857',
    hat: '#fbbf24',
    hatBand: '#92400e',
    skin: '#f1c27d',
    hair: '#5c4033',
    accent: '#10b981',
    bgTop: '#d1fae5',
    bgBottom: '#a7f3d0',
    solvedLine: '¡Así se hace! El agua del Oasis canta de alegría con tu respuesta.',
  },
  diques_flotantes: {
    name: 'Ing. Valentina',
    role: 'Guardiana de los Diques',
    tunic: '#0284c7',
    tunicShade: '#0369a1',
    hat: '#fde047',
    hatBand: '#0369a1',
    skin: '#f3cfb6',
    hair: '#3b2f2f',
    accent: '#0ea5e9',
    bgTop: '#e0f2fe',
    bgBottom: '#bae6fd',
    solvedLine: '¡Excelente cálculo e ingenio! Las compuertas de los Diques brillan más fuerte.',
  },
  desierto_secano: {
    name: 'Abuela Rayén',
    role: 'Sabia del Secano',
    tunic: '#d97706',
    tunicShade: '#b45309',
    hat: '#10b981',
    hatBand: '#78350f',
    skin: '#d9a06c',
    hair: '#cbd5e1',
    accent: '#f59e0b',
    bgTop: '#fef3c7',
    bgBottom: '#fde68a',
    solvedLine: '¡Sabiduría pura! El algarrobo y la jarilla guardan tu logro en el Secano.',
  },
  cordillera_cristal: {
    name: 'Kuntur',
    role: 'Vigía de las Cumbres',
    tunic: '#475569',
    tunicShade: '#334155',
    hat: '#22d3ee',
    hatBand: '#0f172a',
    skin: '#e0ac69',
    hair: '#1e293b',
    accent: '#06b6d4',
    bgTop: '#e2e8f0',
    bgBottom: '#bae6fd',
    solvedLine: '¡Qué gran vista de Guardián! Los hielos de la Cordillera resplandecen por vos.',
  },
};

function buildGuardianPortraitSvg(islandId, happy = false) {
  const g = GUARDIAN_PORTRAITS[islandId] || GUARDIAN_PORTRAITS.oasis_esmeralda;
  const mouth = happy
    ? `<path d="M29 44 Q36 52 43 44" fill="none" stroke="#7c2d12" stroke-width="2.6" stroke-linecap="round"/>`
    : `<path d="M30 45 Q36 49 42 45" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>`;
  const eyes = happy
    ? `<path d="M27.5 36.5 Q30 33.5 32.5 36.5" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
       <path d="M39.5 36.5 Q42 33.5 44.5 36.5" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>`
    : `<circle cx="30" cy="36" r="2.5" fill="#1e293b"/>
       <circle cx="42" cy="36" r="2.5" fill="#1e293b"/>
       <circle cx="30.8" cy="35.1" r="0.85" fill="#ffffff"/>
       <circle cx="42.8" cy="35.1" r="0.85" fill="#ffffff"/>`;
  const aura = happy
    ? `<g opacity="0.85">
         <circle cx="36" cy="36" r="34" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 5"/>
         <path d="M12 16 l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" fill="#f59e0b"/>
         <path d="M60 18 l1.1 2.5 2.5 1.1-2.5 1.1-1.1 2.5-1.1-2.5-2.5-1.1 2.5-1.1z" fill="#fbbf24"/>
       </g>`
    : '';
  const hatShape =
    islandId === 'cordillera_cristal'
      ? `<path d="M18 30 Q36 10 54 30 Z" fill="${g.hat}"/>
         <rect x="17" y="27" width="38" height="6" rx="3" fill="${g.hatBand}"/>
         <circle cx="36" cy="14" r="3.6" fill="#f8fafc"/>`
      : islandId === 'diques_flotantes'
      ? `<path d="M18 30 C18 16 54 16 54 30 Z" fill="${g.hat}"/>
         <rect x="13" y="28" width="46" height="5.5" rx="2.75" fill="${g.hatBand}"/>`
      : islandId === 'desierto_secano'
      ? `<path d="M16 32 C16 17 56 17 56 32 Z" fill="${g.hair}"/>
         <rect x="17" y="26" width="38" height="6.5" rx="3" fill="${g.hat}"/>
         <circle cx="24" cy="29.2" r="1.8" fill="#fef3c7"/>
         <circle cx="36" cy="29.2" r="1.8" fill="#fef3c7"/>
         <circle cx="48" cy="29.2" r="1.8" fill="#fef3c7"/>`
      : `<ellipse cx="36" cy="29" rx="24" ry="5.5" fill="${g.hat}"/>
         <path d="M21 28 C21 15 51 15 51 28 Z" fill="${g.hat}"/>
         <rect x="21" y="24" width="30" height="4.5" rx="2" fill="${g.hatBand}"/>`;

  return `
    <svg class="ch-portrait-svg" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
      <defs>
        <linearGradient id="gp-bg-${escapeHtml(islandId)}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${g.bgTop}"/>
          <stop offset="100%" stop-color="${g.bgBottom}"/>
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r="33" fill="url(#gp-bg-${escapeHtml(islandId)})"/>
      ${aura}
      <path d="M15 68 C17 54 25 49 36 49 C47 49 55 54 57 68 Z" fill="${g.tunic}"/>
      <path d="M29 50 L36 60 L43 50 Z" fill="${g.tunicShade}"/>
      <rect x="31" y="46" width="10" height="8" rx="4" fill="${g.skin}"/>
      <circle cx="36" cy="36" r="15.5" fill="${g.skin}"/>
      <path d="M20.5 34 C20 23 52 23 51.5 34 L48 31 C40 27 31 27 24 31 Z" fill="${g.hair}"/>
      ${hatShape}
      <circle cx="25.5" cy="40.5" r="2.7" fill="#fb7185" opacity="${happy ? '0.52' : '0.32'}"/>
      <circle cx="46.5" cy="40.5" r="2.7" fill="#fb7185" opacity="${happy ? '0.52' : '0.32'}"/>
      ${eyes}
      ${mouth}
    </svg>`;
}

function buildFirstHintText(challenge, effectiveType) {
  const sub = challenge.subArea ? ` en ${challenge.subArea}` : '';
  if (effectiveType === 'visual_lab') {
    return `Probá mover el control de a poco y observá cómo cambia la bandeja visual antes de comprobar${sub}.`;
  }
  if (effectiveType === 'match') {
    return 'Leé primero una tarjeta de la izquierda, buscá la palabra clave que la describe y descartá las opciones que hablan de otra idea.';
  }
  if (effectiveType === 'order') {
    return 'Preguntate qué paso o valor ocurre primero de todos antes de ubicar una ficha en el Puesto 1.';
  }
  if (effectiveType === 'classify') {
    return 'Ubicá cada ficha en una de las dos cajas y revisá que solamente la respuesta exacta quede en «Corresponde».';
  }
  if (effectiveType === 'complete') {
    return 'Leé la frase completa probando cada opción en el espacio vacío: fijate cuál suena clara y tiene sentido.';
  }
  if (effectiveType === 'true_false') {
    return 'Revisá cada palabra de la afirmación con calma para notar si hay un dato cambiado o exagerado.';
  }
  return `Releé las palabras clave de la consigna${sub} y descartá primero la opción que menos tenga que ver.`;
}

function resetChallengeRuntime(ch) {
  stopSpeaking();
  const session = prepareActivitySession(ch);
  challengeRuntime = {
    id: ch.id,
    activityType: session.activityType,
    meta: session.meta,
    balancedOptions: session.balancedOptions,
    simpleFallback: false,
    attempts: 0,
    hintsAuto: 0,
    hintsRequested: 0,
    hintLevel: 0,
    showHint: false,
    solved: false,
    sparksEarned: 0,
    isFirstTime: true,
    lastWrongOrigIdx: null,
    lastWrongText: '',
    rewardSummary: '',
    worldReactionText: '',
    allRestoredNow: false,
    labValue: session.labSpec ? session.labSpec.initial : 0,
    labSpec: session.labSpec,
    matchData: session.matchData,
    selectedLeftId: null,
    matchedIds: [],
    wrongMatchMsg: '',
    orderItems: session.orderItems || [],
    selectedTopOrigIdx: null,
    classifyBuckets: {},
    discoveryCards: session.discoveryCards || [],
    revealedCards: [],
  };
}

function getEffectiveType(rt) {
  return rt.simpleFallback ? 'multiple_choice' : rt.activityType;
}

function completeChallengeAction(root, onClose, challenge, portal) {
  const rt = challengeRuntime;
  soundFx.success();
  rt.solved = true;
  rt.lastWrongOrigIdx = null;
  rt.lastWrongText = '';
  rt.wrongMatchMsg = '';

  const res = recordChallengeCompletion({
    challenge,
    portalId: portal?.id || null,
    attempts: rt.attempts,
    hintsAuto: rt.hintsAuto,
    hintsRequested: rt.hintsRequested,
    activityType: getEffectiveType(rt),
  });

  rt.allRestoredNow = res.allRestoredNow;
  rt.sparksEarned = Number(res.sparksEarned || 0);
  rt.isFirstTime = Boolean(res.isFirstTime);
  const chap = ISLAND_CHAPTERS[res.restoredIslandId];
  const islObj = ISLANDS.find((i) => i.id === res.restoredIslandId);
  const islName = islObj ? islObj.name : 'el archipiélago';

  if (res.allRestoredNow) {
    soundFx.finale();
    rt.worldReactionText = `¡Todas las islas brillan! El Corazón del Oasis y la Corona celeste se encendieron en el cielo.`;
  } else if (res.islandRestoredNow && chap) {
    soundFx.restoreIsland();
    rt.worldReactionText = `¡${islName} restaurada al 100%! El Faro Santuario iluminó el cielo y ganaste el ${chap.restorationSeal}.`;
  } else if (res.newIslandLevel === 1) {
    soundFx.restoreIsland();
    rt.worldReactionText = `¡El mundo reaccionó! La fuente de agua de ${islName} volvió a correr y se encendió el farol del sendero.`;
  } else if (res.newIslandLevel === 2) {
    soundFx.restoreIsland();
    rt.worldReactionText = `¡${islName} florece! Crecieron nuevos árboles nativos y brilló el segundo farol del camino.`;
  } else {
    rt.worldReactionText = `Tu aprendizaje fortaleció la energía del Corazón del Oasis.`;
  }

  rt.rewardSummary = getSuccessHeadline(res.isFirstTime, res.sparksEarned);

  if (state.scriptUrl.trim()) {
    syncEventsToGoogleSheets(state.scriptUrl, [...state.events, res.record]).catch(() => {});
  }

  renderChallengeModal(root, onClose);
}

function registerMistake(root, onClose, wrongOrigIdx = null, detailText = '') {
  const rt = challengeRuntime;
  soundFx.gentleHint();
  rt.attempts += 1;
  rt.lastWrongOrigIdx = wrongOrigIdx;
  if (rt.hintLevel < 2) {
    rt.hintLevel += 1;
    rt.showHint = rt.hintLevel > 0;
    rt.hintsAuto += 1;
  }
  rt.lastWrongText = getEncouragingRetryMessage(rt.attempts, detailText);
  renderChallengeModal(root, onClose);
}

export function renderActiveModal(root, onClose) {
  const closeWithSpeechStop = () => {
    stopSpeaking();
    onClose();
  };
  const modal = state.activeModal;
  if (!modal) {
    stopSpeaking();
    root.classList.add('hidden');
    root.innerHTML = '';
    return;
  }

  root.classList.remove('hidden');

  if (modal === 'challenge' && state.activeChallengeData?.challenge) {
    const ch = state.activeChallengeData.challenge;
    if (challengeRuntime.id !== ch.id) resetChallengeRuntime(ch);
    renderChallengeModal(root, closeWithSpeechStop);
  } else if (modal === 'missing_area' && state.missingAreaInfo) {
    renderMissingAreaModal(root, closeWithSpeechStop);
  } else if (modal === 'alchemy') {
    renderAlchemyModal(root, closeWithSpeechStop);
  } else if (modal === 'areas') {
    renderAreasModal(root, closeWithSpeechStop);
  } else if (modal === 'quests') {
    renderQuestsModal(root, closeWithSpeechStop);
  } else if (modal === 'collection') {
    renderCollectionModal(root, closeWithSpeechStop);
  } else if (modal === 'npc' && state.activeNpcIsland) {
    renderNpcModal(root, closeWithSpeechStop);
  } else if (modal === 'finale') {
    renderFinaleModal(root, closeWithSpeechStop);
  }
}

function renderMissingAreaModal(root, onClose) {
  const info = state.missingAreaInfo;
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ma-title">
      <div class="modal-card modal-card-sm">
        <div class="modal-header">
          <div>
            <div class="challenge-kicker">Portal curricular · ${escapeHtml(info.portalLabel || '')}</div>
            <h2 id="ma-title" class="challenge-title">Área no disponible en ${info.grade}° grado</h2>
          </div>
          <button type="button" class="modal-close" id="btn-ma-close" aria-label="Cerrar">×</button>
        </div>
        <div class="modal-body">
          <p class="challenge-sub" style="line-height:1.5;">
            Este portal está reservado para <strong>${escapeHtml(info.expectedArea)}</strong>, pero el banco curricular
            de ${info.grade}° grado no tiene consignas cargadas para esa área todavía.
            Elegí un desafío disponible desde el menú de Áreas.
          </p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn btn-outline" id="btn-ma-ok">Cerrar</button>
            <button type="button" class="btn btn-primary" id="btn-ma-areas">Abrir Áreas de ${info.grade}°</button>
          </div>
        </div>
      </div>
    </div>`;
  root.querySelector('#btn-ma-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-ma-ok')?.addEventListener('click', onClose);
  root.querySelector('#btn-ma-areas')?.addEventListener('click', () => {
    state.activeModal = 'areas';
    renderActiveModal(root, onClose);
  });
}

function renderInteractiveStage(challenge, rt) {
  const effective = getEffectiveType(rt);
  const balanced = rt.balancedOptions;

  if (effective === 'visual_lab' && rt.labSpec) {
    const spec = rt.labSpec;
    const visualCount = Math.min(Math.max(0, rt.labValue), 30);
    const showVisualGrid = spec.maxVal <= 40 && spec.step === 1;
    return `
      <div class="interaction-stage lab-stage">
        <div class="lab-readout-row">
          <div>
            <div class="lab-label">Tu valor actual</div>
            <div class="lab-value mono-num">${rt.labValue}${spec.unit ? ` <span class="lab-unit">${escapeHtml(spec.unit)}</span>` : ''}</div>
          </div>
          <div class="lab-range-hint mono-num">Rango: ${spec.minVal} a ${spec.maxVal}</div>
        </div>

        ${
          showVisualGrid
            ? `<div class="lab-visual-tray" aria-hidden="true">
                ${Array.from({ length: visualCount })
                  .map(() => `<span class="lab-glyph">●</span>`)
                  .join('')}
                ${visualCount === 0 ? `<span class="lab-empty">Todavía no agregaste unidades</span>` : ''}
              </div>`
            : ''
        }

        <div class="lab-controls">
          <button type="button" class="btn btn-outline btn-sm lab-step-btn" data-lab-delta="${-spec.step * 5}">−${spec.step * 5}</button>
          <button type="button" class="btn btn-outline btn-sm lab-step-btn" data-lab-delta="${-spec.step}">−${spec.step}</button>
          <input id="lab-slider" type="range" class="lab-slider" min="${spec.minVal}" max="${spec.maxVal}" step="${spec.step}" value="${rt.labValue}" aria-label="Ajustar respuesta numérica" />
          <button type="button" class="btn btn-outline btn-sm lab-step-btn" data-lab-delta="${spec.step}">+${spec.step}</button>
          <button type="button" class="btn btn-outline btn-sm lab-step-btn" data-lab-delta="${spec.step * 5}">+${spec.step * 5}</button>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary" id="btn-lab-check" ${rt.solved ? 'disabled' : ''}>
            Comprobar valor
          </button>
        </div>
      </div>`;
  }

  if (effective === 'match' && rt.matchData) {
    const md = rt.matchData;
    return `
      <div class="interaction-stage match-stage">
        <div class="match-columns">
          <div class="match-col">
            <div class="match-col-title">Conceptos / Pistas</div>
            ${md.pairs
              .map((p) => {
                const isDone = rt.matchedIds.includes(p.id);
                const isSel = rt.selectedLeftId === p.id;
                return `
                  <button type="button" class="match-card ${isSel ? 'selected' : ''} ${isDone ? 'matched' : ''}" data-match-left="${p.id}" ${isDone || rt.solved ? 'disabled' : ''}>
                    ${isDone ? '✓ ' : ''}${escapeHtml(p.left)}
                  </button>`;
              })
              .join('')}
          </div>
          <div class="match-col">
            <div class="match-col-title">Elegí su pareja correcta</div>
            ${md.rightItems
              .map((r) => {
                const isDone = !r.isWrong && rt.matchedIds.includes(r.pairId);
                return `
                  <button type="button" class="match-card right ${isDone ? 'matched' : ''}" data-match-right="${r.id}" ${isDone || rt.solved ? 'disabled' : ''}>
                    ${isDone ? '✓ ' : ''}${escapeHtml(r.label || r.text)}
                  </button>`;
              })
              .join('')}
          </div>
        </div>
        ${rt.wrongMatchMsg ? `<p class="inline-warn-msg">${escapeHtml(rt.wrongMatchMsg)}</p>` : ''}
      </div>`;
  }

  if (effective === 'order') {
    const items = rt.orderItems;
    const selectedObj =
      rt.selectedTopOrigIdx !== null
        ? items.find((i) => i.origIdx === rt.selectedTopOrigIdx)
        : null;
    return `
      <div class="interaction-stage order-stage">
        <div class="order-target-slot ${selectedObj ? 'filled' : ''}">
          <span class="order-slot-label">Puesto 1 · Tu elección</span>
          <span class="order-slot-value">${selectedObj ? escapeHtml(selectedObj.label || selectedObj.text) : 'Tocá una ficha abajo para ubicarla acá'}</span>
        </div>

        <div class="order-tray">
          ${items
            .map((it) => {
              const isSelected = rt.selectedTopOrigIdx === it.origIdx;
              const isWrong = rt.lastWrongOrigIdx === it.origIdx && !rt.solved;
              return `
                <button type="button" class="order-tile ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}" data-order-idx="${it.origIdx}" ${rt.solved ? 'disabled' : ''}>
                  <span>${escapeHtml(it.label || it.text)}</span>
                </button>`;
            })
            .join('')}
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary" id="btn-order-check" ${rt.selectedTopOrigIdx === null || rt.solved ? 'disabled' : ''}>
            Confirmar orden
          </button>
        </div>
      </div>`;
  }

  if (effective === 'classify') {
    return `
      <div class="interaction-stage">
        <div class="classify-grid">
          ${balanced
            .map((opt) => {
              const bucket = rt.classifyBuckets[opt.origIdx] || '';
              return `
                <div class="classify-row ${bucket === 'match' ? 'bucket-match' : bucket === 'discard' ? 'bucket-discard' : ''}">
                  <span style="font-weight:700;font-size:0.86rem;color:#0f172a;flex:1;min-width:160px;">
                    ${escapeHtml(opt.text)}
                  </span>
                  <div class="classify-actions">
                    <button type="button" class="classify-pill-btn ${bucket === 'match' ? 'active-match' : ''}" data-cls-idx="${opt.origIdx}" data-cls-bucket="match" ${rt.solved ? 'disabled' : ''}>
                      ✓ Corresponde
                    </button>
                    <button type="button" class="classify-pill-btn ${bucket === 'discard' ? 'active-discard' : ''}" data-cls-idx="${opt.origIdx}" data-cls-bucket="discard" ${rt.solved ? 'disabled' : ''}>
                      Descartar
                    </button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:10px;">
          <button type="button" class="btn btn-primary" id="btn-classify-check" ${rt.solved ? 'disabled' : ''}>
            Comprobar clasificación
          </button>
        </div>
      </div>`;
  }

  // Modo Verdadero o Falso: dos tarjetas grandes lado a lado
  if (effective === 'true_false') {
    return `
      <div class="tf-options-grid">
        ${balanced
          .map((opt) => {
            const isTrue = /verdad/i.test(opt.text);
            let cls = `tf-option-btn ${isTrue ? 'tf-true' : 'tf-false'}`;
            if (rt.solved && opt.origIdx === challenge.correctIndex) cls += ' correct';
            else if (rt.lastWrongOrigIdx === opt.origIdx && !rt.solved) cls += ' wrong';
            return `
              <button type="button" class="${cls}" data-opt-idx="${opt.origIdx}" ${rt.solved ? 'disabled' : ''}>
                <span class="tf-glyph" aria-hidden="true">${isTrue ? '✓' : '✕'}</span>
                <span class="tf-label">${escapeHtml(opt.text)}</span>
                ${
                  rt.solved && opt.origIdx === challenge.correctIndex
                    ? '<span class="tf-check-tag">Correcta</span>'
                    : ''
                }
              </button>`;
          })
          .join('')}
      </div>`;
  }

  // Modo completar y opción múltiple equilibrada (A, B, C)
  const isComplete = effective === 'complete';
  return `
    <div>
      ${
        isComplete
          ? `<div class="complete-blank-box">${escapeHtml(getCompletePrompt(challenge))}</div>`
          : ''
      }
      <div class="options-list">
        ${balanced
          .map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            let cls = 'option-btn';
            if (rt.solved && opt.origIdx === challenge.correctIndex) cls += ' correct';
            else if (rt.lastWrongOrigIdx === opt.origIdx && !rt.solved) cls += ' wrong';
            return `
              <button type="button" class="${cls}" data-opt-idx="${opt.origIdx}" ${rt.solved ? 'disabled' : ''}>
                <div class="option-row-inner">
                  <span class="option-letter">${letter}</span>
                  <span>${escapeHtml(opt.text)}</span>
                </div>
                ${
                  rt.solved && opt.origIdx === challenge.correctIndex
                    ? '<span class="option-correct-mark" aria-hidden="true">✓</span>'
                    : ''
                }
              </button>`;
          })
          .join('')}
      </div>
    </div>`;
}

function renderChallengeModal(root, onClose) {
  const { challenge, portal } = state.activeChallengeData;
  const rt = challengeRuntime;
  const grade = Number(state.save.profile.grade);
  const bank = getActiveBank();
  const islandId = portal?.island || challenge.island || 'oasis_esmeralda';
  const islObj = ISLANDS.find((i) => i.id === islandId);
  const islName = islObj ? islObj.name : challenge.island;
  const guardian = GUARDIAN_PORTRAITS[islandId] || GUARDIAN_PORTRAITS.oasis_esmeralda;
  const effective = getEffectiveType(rt);
  const modeMeta = rt.simpleFallback
    ? { label: 'Opción simple', instruction: 'Elegí la respuesta correcta entre las 3 opciones.' }
    : rt.meta;
  const canToggleSimple =
    rt.activityType !== 'multiple_choice' && rt.activityType !== 'true_false' && !rt.solved;
  const speechOk = isSpeechSupported();
  const firstHintText = buildFirstHintText(challenge, effective);
  const hintBtnLabel = rt.hintLevel === 0 ? 'Pedir pista' : 'Ver otra pista';
  const bubbleText = rt.solved ? guardian.solvedLine : challenge.storyContext;

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ch-title">
      <div class="modal-card challenge-modal-card theme-${escapeHtml(islandId)} ${rt.solved ? 'is-solved' : ''}">
        <div class="modal-header ch-header">
          <div style="flex:1;min-width:0;">
            <div class="challenge-kicker ch-kicker">
              ${escapeHtml(challenge.grade)}° Grado · ${escapeHtml(challenge.area)} · ${escapeHtml(modeMeta.label)}
            </div>
            <h2 id="ch-title" class="challenge-title ch-title">${escapeHtml(challenge.title)}</h2>
            <p class="challenge-sub ch-sub">${escapeHtml(portal ? `${portal.label} · ${islName}` : `${challenge.subArea} · ${islName}`)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            ${
              speechOk
                ? `<button type="button" class="tts-btn" id="btn-ch-tts" aria-label="Escuchar consigna en voz alta">Escuchar</button>`
                : ''
            }
            <button type="button" class="modal-close" id="btn-ch-close" aria-label="Cerrar desafío">×</button>
          </div>
        </div>

        <div class="modal-body ch-body">
          <div class="ch-guide-row">
            <div class="ch-portrait-wrap ${rt.solved ? 'is-solved' : ''}">
              ${buildGuardianPortraitSvg(islandId, rt.solved)}
            </div>
            <div class="ch-guide-content">
              <div class="ch-guide-meta">
                <strong>${escapeHtml(guardian.name)}</strong>
                <span>${escapeHtml(guardian.role)}</span>
              </div>
              <div class="ch-speech-bubble">
                ${escapeHtml(bubbleText)}
              </div>
            </div>
          </div>

          <div class="ch-question-card">
            <div class="ch-question-label">${escapeHtml(modeMeta.label)}</div>
            <p class="challenge-question">${escapeHtml(challenge.question)}</p>
            <p class="challenge-mode-hint">${escapeHtml(modeMeta.instruction)}</p>
          </div>

          ${renderInteractiveStage(challenge, rt)}

          ${
            rt.lastWrongText && !rt.solved
              ? `<div class="feedback-banner ch-retry-banner">${escapeHtml(rt.lastWrongText)}</div>`
              : ''
          }

          ${
            rt.hintLevel > 0 && !rt.solved
              ? `<div class="hint-ladder-box" role="status" aria-live="polite">
                  <div class="hint-step">
                    <span class="hint-step-tag">Pista 1 de 2</span>
                    <p>${escapeHtml(firstHintText)}</p>
                  </div>
                  ${
                    rt.hintLevel >= 2
                      ? `<div class="hint-step hint-step-final">
                          <span class="hint-step-tag">Pista 2 de 2</span>
                          <p>${escapeHtml(challenge.learningWindowHint)}</p>
                        </div>`
                      : ''
                  }
                </div>`
              : ''
          }

          ${
            rt.solved
              ? `<div class="celebration-reward-card" role="status" aria-live="polite">
                  <div class="reward-top-row">
                    <div class="reward-sparkle-ring" aria-hidden="true">
                      <span class="reward-star-main">★</span>
                      <span class="reward-spark-dot d1"></span>
                      <span class="reward-spark-dot d2"></span>
                      <span class="reward-spark-dot d3"></span>
                      <span class="reward-spark-dot d4"></span>
                    </div>
                    <div class="reward-headline-wrap">
                      <div class="celebration-title">${escapeHtml(rt.rewardSummary)}</div>
                      <p class="celebration-text">${escapeHtml(challenge.celebrationNote)}</p>
                    </div>
                    ${
                      rt.isFirstTime && rt.sparksEarned > 0
                        ? `<div class="reward-chispas-pill mono-num">+${rt.sparksEarned} Chispas</div>`
                        : `<div class="reward-chispas-pill is-replay">Repaso</div>`
                    }
                  </div>
                  ${
                    rt.worldReactionText
                      ? `<p class="celebration-world">${escapeHtml(rt.worldReactionText)}</p>`
                      : ''
                  }
                  <p class="celebration-meta">
                    Capacidad: <strong>${escapeHtml(challenge.capacity)}</strong> · Formato: ${escapeHtml(modeMeta.label)} · Intentos: ${rt.attempts}
                  </p>
                </div>`
              : ''
          }

          <div class="modal-footer-bar">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              ${
                !rt.solved && rt.hintLevel < 2
                  ? `<button type="button" class="btn btn-soft btn-sm" id="btn-req-hint">${hintBtnLabel}</button>`
                  : `<span style="font-size:0.74rem;color:#64748b;">Eje: ${escapeHtml(challenge.axis)}</span>`
              }
              ${
                canToggleSimple
                  ? `<button type="button" class="btn btn-outline btn-sm" id="btn-toggle-simple">
                      ${rt.simpleFallback ? 'Volver a modo interactivo' : 'Cambiar a opción simple'}
                    </button>`
                  : ''
              }
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${
                rt.solved
                  ? rt.allRestoredNow
                    ? `<button type="button" class="btn btn-amber" id="btn-open-finale">Ver Diploma Final</button>
                       <button type="button" class="btn btn-primary" id="btn-ch-done">Seguir explorando</button>`
                    : `<button type="button" class="btn btn-sky" id="btn-next-area">Siguiente en ${escapeHtml(challenge.area)}</button>
                       <button type="button" class="btn btn-primary" id="btn-ch-done">Volver al Mapa 3D</button>`
                  : `<button type="button" class="btn btn-outline btn-sm" id="btn-ch-back">Seguir explorando</button>`
              }
            </div>
          </div>
        </div>
      </div>
    </div>`;

  // Auto-lectura si está activada en preferencias
  if (state.globalSettings.ttsEnabled && !rt.solved && rt.attempts === 0 && rt.hintLevel === 0) {
    speakText(`${challenge.title}. ${challenge.question}`);
  }

  root.querySelector('#btn-ch-tts')?.addEventListener('click', () => {
    const text = `${challenge.title}. ${challenge.storyContext}. ${challenge.question}. ${modeMeta.instruction}`;
    speakText(text);
  });

  root.querySelector('#btn-ch-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-ch-back')?.addEventListener('click', onClose);
  root.querySelector('#btn-ch-done')?.addEventListener('click', onClose);
  root.querySelector('#btn-open-finale')?.addEventListener('click', () => {
    state.activeModal = 'finale';
    renderActiveModal(root, onClose);
  });

  root.querySelector('#btn-req-hint')?.addEventListener('click', () => {
    if (rt.hintLevel < 2) {
      rt.hintLevel += 1;
      rt.showHint = rt.hintLevel > 0;
      rt.hintsRequested += 1;
    }
    soundFx.flip();
    renderChallengeModal(root, onClose);
  });

  root.querySelector('#btn-toggle-simple')?.addEventListener('click', () => {
    rt.simpleFallback = !rt.simpleFallback;
    rt.lastWrongOrigIdx = null;
    rt.lastWrongText = '';
    rt.wrongMatchMsg = '';
    renderChallengeModal(root, onClose);
  });

  // Eventos: Laboratorio visual
  root.querySelector('#lab-slider')?.addEventListener('input', (e) => {
    rt.labValue = Number(e.target.value);
    const valEl = root.querySelector('.lab-value');
    if (valEl && rt.labSpec) {
      valEl.innerHTML = `${rt.labValue}${rt.labSpec.unit ? ` <span class="lab-unit">${escapeHtml(rt.labSpec.unit)}</span>` : ''}`;
    }
    const tray = root.querySelector('.lab-visual-tray');
    if (tray) {
      const vc = Math.min(Math.max(0, rt.labValue), 30);
      tray.innerHTML =
        Array.from({ length: vc })
          .map(() => `<span class="lab-glyph">●</span>`)
          .join('') + (vc === 0 ? `<span class="lab-empty">Todavía no agregaste unidades</span>` : '');
    }
  });

  root.querySelectorAll('[data-lab-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!rt.labSpec || rt.solved) return;
      const delta = Number(btn.getAttribute('data-lab-delta'));
      rt.labValue = Math.max(
        rt.labSpec.minVal,
        Math.min(rt.labSpec.maxVal, rt.labValue + delta)
      );
      soundFx.flip();
      renderChallengeModal(root, onClose);
    });
  });

  root.querySelector('#btn-lab-check')?.addEventListener('click', () => {
    if (rt.solved || !rt.labSpec) return;
    const res = validateVisualLab(rt.labValue, rt.labSpec);
    if (res.ok) {
      rt.attempts += 1;
      completeChallengeAction(root, onClose, challenge, portal);
    } else {
      registerMistake(root, onClose, null, getDirectionHint(res));
    }
  });

  // Eventos: Conectar parejas
  root.querySelectorAll('[data-match-left]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved) return;
      rt.selectedLeftId = btn.getAttribute('data-match-left');
      rt.wrongMatchMsg = '';
      soundFx.flip();
      renderChallengeModal(root, onClose);
    });
  });

  root.querySelectorAll('[data-match-right]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved || !rt.matchData) return;
      const rightId = btn.getAttribute('data-match-right');
      const rItem = rt.matchData.rightItems.find((x) => x.id === rightId);
      const res = validateMatchPair(rt.selectedLeftId, rItem);
      if (res.reason === 'no_left_selected') {
        rt.wrongMatchMsg = getDirectionHint(res);
        renderChallengeModal(root, onClose);
        return;
      }
      if (res.ok) {
        rt.matchedIds.push(rItem.pairId);
        rt.selectedLeftId = null;
        rt.wrongMatchMsg = '';
        soundFx.connect();
        if (rt.matchedIds.length >= rt.matchData.pairs.length) {
          rt.attempts += 1;
          completeChallengeAction(root, onClose, challenge, portal);
        } else {
          renderChallengeModal(root, onClose);
        }
      } else {
        rt.selectedLeftId = null;
        rt.wrongMatchMsg = getDirectionHint(res);
        registerMistake(root, onClose, null, getDirectionHint(res));
      }
    });
  });

  // Eventos: Ordenar secuencia
  root.querySelectorAll('[data-order-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved) return;
      rt.selectedTopOrigIdx = Number(btn.getAttribute('data-order-idx'));
      rt.lastWrongOrigIdx = null;
      soundFx.flip();
      renderChallengeModal(root, onClose);
    });
  });

  root.querySelector('#btn-order-check')?.addEventListener('click', () => {
    if (rt.solved) return;
    const res = validateOrderTop(rt.selectedTopOrigIdx, challenge);
    if (res.ok) {
      rt.attempts += 1;
      completeChallengeAction(root, onClose, challenge, portal);
    } else {
      registerMistake(root, onClose, rt.selectedTopOrigIdx, getDirectionHint(res));
    }
  });

  // Eventos: Clasificar
  root.querySelectorAll('[data-cls-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved) return;
      const idx = Number(btn.getAttribute('data-cls-idx'));
      const bucket = btn.getAttribute('data-cls-bucket');
      rt.classifyBuckets[idx] = bucket;
      soundFx.flip();
      renderChallengeModal(root, onClose);
    });
  });

  root.querySelector('#btn-classify-check')?.addEventListener('click', () => {
    if (rt.solved) return;
    const res = validateClassification(rt.classifyBuckets, challenge);
    if (res.ok) {
      rt.attempts += 1;
      completeChallengeAction(root, onClose, challenge, portal);
    } else {
      registerMistake(root, onClose, null, getDirectionHint(res));
    }
  });

  // Eventos: Opción múltiple y Completar
  root.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved) return;
      const origIdx = Number(btn.getAttribute('data-opt-idx'));
      const res =
        effective === 'complete'
          ? validateCompleteChoice(origIdx, challenge)
          : validateMultipleChoice(origIdx, challenge);
      if (res.ok) {
        rt.attempts += 1;
        completeChallengeAction(root, onClose, challenge, portal);
      } else {
        registerMistake(root, onClose, origIdx, '');
      }
    });
  });

  root.querySelector('#btn-next-area')?.addEventListener('click', () => {
    const doneIds = getCompletedChallengeIdsForActiveStudent();
    const next = getNextChallengeInArea(grade, challenge.area, challenge.id, doneIds, bank);
    if (next) {
      state.activeChallengeData = { portal, challenge: next };
      resetChallengeRuntime(next);
      renderChallengeModal(root, onClose);
    }
  });
}

function renderAlchemyModal(root, onClose) {
  const elList = Object.values(ELEMENTS);
  const inv = state.save.inventory;
  const built = state.save.craftedTools;

  const statusText =
    selectedAlchemyEls.length === 0
      ? 'Seleccioná 2 elementos arriba para combinarlos.'
      : selectedAlchemyEls.length === 1
      ? `Elegido: ${ELEMENTS[selectedAlchemyEls[0]].name}. Falta 1 elemento más.`
      : `Mezcla lista: ${ELEMENTS[selectedAlchemyEls[0]].shortName} + ${ELEMENTS[selectedAlchemyEls[1]].shortName}`;

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="alc-title">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h2 id="alc-title" class="challenge-title">Varita Alquímica del Saber</h2>
            <p class="challenge-sub">Combiná 2 elementos mendocinos para construir herramientas y desbloquear nuevas islas.</p>
          </div>
          <button type="button" class="modal-close" id="btn-alc-close" aria-label="Cerrar varita">×</button>
        </div>

        <div class="modal-body">
          <div>
            <p class="field-label">1. Tus elementos disponibles (elegí 2):</p>
            <div class="elements-grid">
              ${elList
                .map((el) => {
                  const count = inv[el.id] || 0;
                  const sel = selectedAlchemyEls.includes(el.id);
                  return `
                    <button type="button" class="element-card ${sel ? 'selected' : ''} ${count === 0 ? 'empty' : ''}" data-el-id="${el.id}">
                      <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
                        <span style="width:16px;height:16px;border-radius:50%;background:${el.color};display:inline-block;"></span>
                        <span class="mono-num" style="font-weight:800;font-size:0.78rem;">×${count}</span>
                      </div>
                      <div>
                        <div style="font-weight:800;font-size:0.86rem;color:#0f172a;">${escapeHtml(el.name)}</div>
                        <div style="font-size:0.72rem;color:#64748b;">${escapeHtml(el.shortName)}</div>
                      </div>
                    </button>`;
                })
                .join('')}
            </div>
          </div>

          <div class="combine-bar">
            <span>${escapeHtml(statusText)}</span>
            <button type="button" class="btn btn-primary" id="btn-alc-combine" ${selectedAlchemyEls.length !== 2 ? 'disabled' : ''}>
              Combinar elementos
            </button>
          </div>

          ${
            alchemyFeedback
              ? `<div class="feedback-banner emerald">${escapeHtml(alchemyFeedback)}</div>`
              : ''
          }

          <div>
            <p class="field-label">2. Recetario del Guardián:</p>
            <div class="recipes-grid">
              ${ALCHEMY_RECIPES.map((rec) => {
                const isBuilt = built.includes(rec.id);
                const canCraft =
                  (inv[rec.ingredients[0]] || 0) > 0 && (inv[rec.ingredients[1]] || 0) > 0;
                return `
                  <button type="button" class="recipe-card ${isBuilt ? 'built' : canCraft ? 'ready' : ''}" data-rec-id="${rec.id}">
                    <div style="font-weight:800;font-size:0.86rem;color:#0f172a;">
                      ${isBuilt ? '✓ ' : ''}${escapeHtml(rec.name)}
                    </div>
                    <div style="margin-top:3px;font-size:0.74rem;font-weight:700;color:#475569;">
                      ${escapeHtml(ELEMENTS[rec.ingredients[0]].shortName)} + ${escapeHtml(ELEMENTS[rec.ingredients[1]].shortName)}
                    </div>
                    <div style="margin-top:4px;font-size:0.72rem;color:#64748b;">${escapeHtml(rec.description)}</div>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-alc-close')?.addEventListener('click', () => {
    alchemyFeedback = '';
    onClose();
  });

  root.querySelectorAll('[data-el-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-el-id');
      alchemyFeedback = '';
      if (selectedAlchemyEls.includes(id)) {
        selectedAlchemyEls = selectedAlchemyEls.filter((x) => x !== id);
      } else if ((inv[id] || 0) <= 0) {
        alchemyFeedback = `Todavía no recolectaste ${ELEMENTS[id].name}. Explorá las islas para juntarlo.`;
      } else if (selectedAlchemyEls.length < 2) {
        selectedAlchemyEls = [...selectedAlchemyEls, id];
      } else {
        selectedAlchemyEls = [selectedAlchemyEls[1], id];
      }
      renderAlchemyModal(root, onClose);
    });
  });

  root.querySelectorAll('[data-rec-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = ALCHEMY_RECIPES.find((r) => r.id === btn.getAttribute('data-rec-id'));
      if (!rec) return;
      if ((inv[rec.ingredients[0]] || 0) > 0 && (inv[rec.ingredients[1]] || 0) > 0) {
        selectedAlchemyEls = [...rec.ingredients];
        alchemyFeedback = '';
      } else {
        alchemyFeedback = `Necesitás juntar ${ELEMENTS[rec.ingredients[0]].shortName} y ${ELEMENTS[rec.ingredients[1]].shortName} en el mapa.`;
      }
      renderAlchemyModal(root, onClose);
    });
  });

  root.querySelector('#btn-alc-combine')?.addEventListener('click', () => {
    if (selectedAlchemyEls.length !== 2) return;
    const [a, b] = selectedAlchemyEls;
    const match = ALCHEMY_RECIPES.find(
      (r) =>
        (r.ingredients[0] === a && r.ingredients[1] === b) ||
        (r.ingredients[0] === b && r.ingredients[1] === a)
    );
    if (!match) {
      soundFx.gentleHint();
      alchemyFeedback = 'Esa mezcla aún no forma una herramienta. Probá otra combinación del recetario.';
    } else if (built.includes(match.id) && match.id !== 'vergel_protector') {
      alchemyFeedback = `Ya creaste "${match.name}" y su camino mágico está activo.`;
    } else {
      soundFx.craft();
      craftToolRecipe(match);
      selectedAlchemyEls = [];
      alchemyFeedback = match.effectText;
    }
    renderAlchemyModal(root, onClose);
  });
}

function renderAreasModal(root, onClose) {
  const grade = Number(state.save.profile.grade);
  const bank = getActiveBank();
  const areas = getAreasForGrade(grade);
  const doneIds = getCompletedChallengeIdsForActiveStudent();

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="areas-title">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h2 id="areas-title" class="challenge-title">Mazos por Área · ${grade}° Grado</h2>
            <p class="challenge-sub">Accedé a las 6 modalidades interactivas de cualquier área sin necesidad de buscar portales.</p>
          </div>
          <button type="button" class="modal-close" id="btn-areas-close" aria-label="Cerrar mazos">×</button>
        </div>

        <div class="modal-body">
          <div class="areas-deck-grid">
            ${areas
              .map((area) => {
                const deck = getChallengesForGradeAndArea(grade, area, bank);
                const doneCount = deck.filter((c) => doneIds.includes(c.id)).length;
                const pct = deck.length > 0 ? Math.round((doneCount / deck.length) * 100) : 0;
                const allDone = deck.length > 0 && doneCount >= deck.length;
                return `
                  <button type="button" class="area-deck-card ${allDone ? 'complete' : ''}" data-area-name="${escapeHtml(area)}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                      <strong style="font-size:0.9rem;color:#0f172a;">${escapeHtml(area)}</strong>
                      <span>${allDone ? '✓' : ''}</span>
                    </div>
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:5px;">
                        <span>${allDone ? 'Repasar' : 'Abrir desafíos'}</span>
                        <span class="mono-num">${doneCount}/${deck.length}</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-areas-close')?.addEventListener('click', onClose);
  root.querySelectorAll('[data-area-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const area = btn.getAttribute('data-area-name');
      const deck = getChallengesForGradeAndArea(grade, area, bank);
      if (deck.length === 0) return;
      const firstPending = deck.find((c) => !doneIds.includes(c.id)) || deck[0];
      state.activeChallengeData = { portal: null, challenge: firstPending };
      state.activeModal = 'challenge';
      resetChallengeRuntime(firstPending);
      renderActiveModal(root, onClose);
    });
  });
}

function renderCollectionModal(root, onClose) {
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  const lvInfo = computeGuardianProgress(state.save, doneCount);
  const unlockedItems = new Set(state.save.collectionItems || []);
  const unlockedCos = new Set(state.save.unlockedCosmetics || []);
  const equipped = state.save.equippedCosmetics || { cape: 'cape_sky', wand: 'wand_gold', pet: 'pet_none' };

  const visibleItems =
    collectionCategory === 'all'
      ? COLLECTION_ITEMS
      : COLLECTION_ITEMS.filter((it) => it.category === collectionCategory);

  const slots = [
    { id: 'cape', label: 'Capa del Guardián' },
    { id: 'wand', label: 'Brillo de la Varita' },
    { id: 'pet', label: 'Mascota Acompañante' },
  ];

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="col-title">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <div class="challenge-kicker">Progreso del Guardián · Nivel ${lvInfo.level}</div>
            <h2 id="col-title" class="challenge-title">Mi Colección Mágica y Estilo</h2>
            <p class="challenge-sub">${unlockedItems.size}/${COLLECTION_ITEMS.length} descubrimientos reunidos · ${state.save.openedChestIds.length}/6 cofres secretos abiertos</p>
          </div>
          <button type="button" class="modal-close" id="btn-col-close" aria-label="Cerrar colección">×</button>
        </div>

        <div class="modal-body">
          <div class="level-banner">
            <div>
              <strong>Nivel ${lvInfo.level} · ${escapeHtml(lvInfo.title)}</strong>
              <p style="font-size:0.76rem;color:#475569;margin-top:2px;">${escapeHtml(lvInfo.description)}</p>
            </div>
            <div style="min-width:190px;">
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;font-weight:800;color:#0369a1;margin-bottom:4px;">
                <span class="mono-num">${lvInfo.xp} XP</span>
                <span>${lvInfo.nextLevel ? `Siguiente: ${lvInfo.nextLevel.minXp} XP` : 'Nivel Máximo'}</span>
              </div>
              <div class="progress-track" style="height:8px;">
                <div class="progress-fill" style="width:${lvInfo.pctToNext}%"></div>
              </div>
            </div>
          </div>

          <div class="collection-tabs">
            <button type="button" class="filter-btn ${collectionTab === 'album' ? 'active-emerald' : ''}" data-col-tab="album">
              Álbum de Mendoza (${unlockedItems.size}/${COLLECTION_ITEMS.length})
            </button>
            <button type="button" class="filter-btn ${collectionTab === 'cosmetics' ? 'active' : ''}" data-col-tab="cosmetics">
              Cosméticos del Guardián
            </button>
          </div>

          ${
            collectionTab === 'album'
              ? `
                <div class="collection-tabs">
                  <button type="button" class="filter-btn ${collectionCategory === 'all' ? 'active' : ''}" data-col-cat="all">Todos</button>
                  ${COLLECTION_CATEGORIES.map(
                    (cat) =>
                      `<button type="button" class="filter-btn ${collectionCategory === cat.id ? 'active-emerald' : ''}" data-col-cat="${cat.id}">${escapeHtml(cat.label)}</button>`
                  ).join('')}
                </div>
                <div class="collection-grid">
                  ${visibleItems
                    .map((it) => {
                      const ok = unlockedItems.has(it.id);
                      return `
                        <article class="collection-card ${ok ? 'unlocked' : 'locked'}">
                          <div class="collection-art">${renderCollectionSvg(it.icon, ok ? it.accent : '#94a3b8')}</div>
                          <div class="collection-name">${ok ? escapeHtml(it.name) : 'Por descubrir'}</div>
                          <p class="collection-desc">${ok ? escapeHtml(it.description) : escapeHtml(it.unlockRule)}</p>
                          ${ok ? `<div class="collection-fact">${escapeHtml(it.fact)}</div>` : ''}
                        </article>`;
                    })
                    .join('')}
                </div>`
              : `
                <div class="cosmetics-section">
                  <p style="font-size:0.78rem;color:#475569;">Los cosméticos cambian el aspecto de tu Guardián en el mundo 3D y no otorgan ventajas académicas.</p>
                  ${slots
                    .map((slot) => {
                      const list = COSMETIC_ITEMS.filter((c) => c.slot === slot.id);
                      return `
                        <div>
                          <div class="quest-section-title">${escapeHtml(slot.label)}</div>
                          <div class="cosmetics-grid">
                            ${list
                              .map((item) => {
                                const isUn = unlockedCos.has(item.id);
                                const isEq = equipped[slot.id] === item.id;
                                return `
                                  <button type="button" class="cosmetic-btn ${isEq ? 'equipped' : ''}" data-cos-slot="${slot.id}" data-cos-id="${item.id}" ${isUn ? '' : 'disabled'}>
                                    <span class="cosmetic-swatch" style="background:${item.css};"></span>
                                    <div>
                                      <div style="font-weight:800;font-size:0.82rem;color:#0f172a;">${escapeHtml(item.name)}</div>
                                      <div style="font-size:0.7rem;color:#64748b;">${isEq ? 'Equipado' : isUn ? 'Disponible' : escapeHtml(item.unlockHint)}</div>
                                    </div>
                                  </button>`;
                              })
                              .join('')}
                          </div>
                        </div>`;
                    })
                    .join('')}
                </div>`
          }
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-col-close')?.addEventListener('click', onClose);
  root.querySelectorAll('[data-col-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      collectionTab = btn.getAttribute('data-col-tab');
      renderCollectionModal(root, onClose);
    });
  });
  root.querySelectorAll('[data-col-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      collectionCategory = btn.getAttribute('data-col-cat');
      renderCollectionModal(root, onClose);
    });
  });
  root.querySelectorAll('[data-cos-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      equipCosmetic(btn.getAttribute('data-cos-slot'), btn.getAttribute('data-cos-id'));
      soundFx.connect();
      renderCollectionModal(root, onClose);
    });
  });
}

function renderQuestsModal(root, onClose) {
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  const lvInfo = computeGuardianProgress(state.save, doneCount);
  const quests = evaluateQuests(state.save, doneCount);
  const mainQuests = quests.filter((q) => q.kind === 'main');
  const secQuests = quests.filter((q) => q.kind === 'secondary');
  const achs = evaluateAchievements(state.save, doneCount);
  const worldStats = getWorldRestorationStats(state.save.completedPortalIds, PORTAL_NODES);

  const renderQ = (q) => `
    <div class="quest-card ${q.done ? 'completed' : ''}">
      <div class="quest-head">
        <div>
          <div class="quest-name">${q.done ? '✓ ' : ''}${escapeHtml(q.title)}</div>
          <p class="quest-desc">${escapeHtml(q.description)} · <strong>${escapeHtml(q.npcName || '')}</strong> · ${escapeHtml(q.stateLabel)}</p>
        </div>
        <span class="quest-reward mono-num">+${q.rewardSparks}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="progress-track" style="flex:1;">
          <div class="progress-fill ${q.done ? '' : 'progress-fill-amber'}" style="width:${q.pct}%"></div>
        </div>
        <span class="mono-num" style="font-size:0.74rem;font-weight:800;color:#334155;">${q.current}/${q.target}</span>
      </div>
    </div>`;

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quests-title">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <div class="challenge-kicker">Nivel ${lvInfo.level} · ${escapeHtml(lvInfo.title)}</div>
            <h2 id="quests-title" class="challenge-title">Historia, Misiones y Logros</h2>
            <p class="challenge-sub">Corazón del Oasis: ${worldStats.pct}% restaurado (${worldStats.donePortals}/${worldStats.totalPortals} portales) · ${state.save.openedChestIds.length}/6 cofres</p>
          </div>
          <button type="button" class="modal-close" id="btn-quests-close" aria-label="Cerrar misiones">×</button>
        </div>

        <div class="modal-body">
          ${
            worldStats.allRestored
              ? `<div class="celebration-box" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;">
                  <div>
                    <strong>¡Completaste los 4 capítulos del Corazón del Oasis!</strong>
                    <p class="celebration-meta">Tu Diploma de Guardián Mayor de Mendoza está listo para ver y descargar.</p>
                  </div>
                  <button type="button" class="btn btn-amber" id="btn-quests-finale">Abrir Diploma</button>
                </div>`
              : ''
          }

          <div>
            <div class="quest-section-title">Crónica de las 4 Islas (Capítulos)</div>
            <div class="chapters-grid">
              ${ISLANDS.map((isl) => {
                const ch = ISLAND_CHAPTERS[isl.id];
                const lvl = getIslandRestorationLevel(isl.id, state.save.completedPortalIds, PORTAL_NODES);
                const pct = Math.round((lvl / 3) * 100);
                return `
                  <div class="chapter-card ${lvl >= 3 ? 'restored' : ''}">
                    <div class="chapter-kicker">${escapeHtml(ch.chapterTitle)} · ${escapeHtml(ch.elementSymbol)}</div>
                    <div class="chapter-name">${escapeHtml(isl.name)}</div>
                    <p class="chapter-stage">${escapeHtml(ch.restorationStages[lvl])}</p>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
                      <div class="progress-track" style="flex:1;height:6px;">
                        <div class="progress-fill ${lvl >= 3 ? '' : 'progress-fill-amber'}" style="width:${pct}%"></div>
                      </div>
                      <span class="mono-num" style="font-size:0.72rem;font-weight:800;color:#334155;">${lvl}/3</span>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>

          <div>
            <div class="quest-section-title">Misiones Principales</div>
            <div class="quest-list">${mainQuests.map(renderQ).join('')}</div>
          </div>

          <div>
            <div class="quest-section-title">Misiones Secundarias (Herbario y Cofres)</div>
            <div class="quest-list">${secQuests.map(renderQ).join('')}</div>
          </div>

          <div>
            <div class="quest-section-title">Logros (${achs.filter((a) => a.unlocked).length}/${achs.length})</div>
            <div class="achievements-grid">
              ${achs
                .map(
                  (a) => `
                <div class="achievement-card ${a.unlocked ? 'unlocked' : ''}">
                  <div style="font-size:1.3rem;">${a.icon}</div>
                  <div style="margin-top:4px;font-weight:800;font-size:0.84rem;color:#0f172a;">${escapeHtml(a.title)}</div>
                  <div style="margin-top:2px;font-size:0.72rem;color:#475569;">${escapeHtml(a.description)}</div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-quests-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-quests-finale')?.addEventListener('click', () => {
    state.activeModal = 'finale';
    renderActiveModal(root, onClose);
  });
}

function renderNpcModal(root, onClose) {
  const isl = state.activeNpcIsland;
  const chap = ISLAND_CHAPTERS[isl.id];
  const lvl = getIslandRestorationLevel(isl.id, state.save.completedPortalIds, PORTAL_NODES);
  const line = chap?.npcLines?.[lvl] || isl.npcGreeting;
  const stageText = chap?.restorationStages?.[lvl] || '';
  const speechOk = isSpeechSupported();

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="npc-title">
      <div class="modal-card modal-card-sm">
        <div class="modal-header">
          <div>
            <div class="challenge-kicker">${escapeHtml(chap?.chapterTitle || isl.name)} · ${lvl}/3 portales</div>
            <h2 id="npc-title" class="challenge-title" style="margin-top:4px;">${escapeHtml(isl.npcName)}</h2>
            <p class="challenge-sub">${escapeHtml(isl.npcRole)}</p>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${speechOk ? `<button type="button" class="tts-btn" id="btn-npc-tts">🔊</button>` : ''}
            <button type="button" class="modal-close" id="btn-npc-close" aria-label="Cerrar diálogo">×</button>
          </div>
        </div>
        <div class="modal-body">
          <div class="challenge-story" style="background:#f0f9ff;border-color:#bae6fd;">
            “${escapeHtml(line)}”
          </div>
          ${
            isl.id === 'desierto_secano'
              ? `<p style="font-size:0.78rem;background:#fffbeb;border:1px solid #fde68a;color:#78350f;padding:8px 10px;border-radius:10px;">
                  <strong>Encargo del Herbario:</strong> Abrí los cofres y completá el álbum <em>Mi Colección Mágica</em> con 3 especies de flora nativa.
                </p>`
              : ''
          }
          ${
            stageText
              ? `<p style="font-size:0.78rem;font-weight:700;color:#047857;">Estado de la isla: ${escapeHtml(stageText)}</p>`
              : ''
          }
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-primary" id="btn-npc-ok">Seguir explorando</button>
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-npc-tts')?.addEventListener('click', () => speakText(line));
  root.querySelector('#btn-npc-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-npc-ok')?.addEventListener('click', onClose);
}

function renderFinaleModal(root, onClose) {
  const name = getStudentDisplayName();
  const grade = Number(state.save.profile.grade);
  const schoolRoom = state.save.profile.schoolRoom || 'Escuela Mendocina';
  const doneChallenges = getCompletedChallengeIdsForActiveStudent().length;
  const worldStats = getWorldRestorationStats(state.save.completedPortalIds, PORTAL_NODES);
  const dateLabel = new Date().toLocaleDateString('es-AR');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="finale-title">
      <div class="modal-card modal-card-wide">
        <div class="modal-header">
          <div>
            <div class="challenge-kicker">Reconocimiento final · Corazón del Oasis</div>
            <h2 id="finale-title" class="challenge-title">Guardián Mayor del Oasis Mágico</h2>
          </div>
          <button type="button" class="modal-close" id="btn-finale-close" aria-label="Cerrar diploma">×</button>
        </div>

        <div class="modal-body">
          <div class="diploma-preview">
            <div class="diploma-kicker">Diploma de Honor · Mendoza</div>
            <div class="diploma-name">${escapeHtml(name)}</div>
            <p class="diploma-sub">${grade}° Grado · ${escapeHtml(schoolRoom)}</p>
            <p class="diploma-body">
              Por reconstruir el Corazón del Oasis y devolverle el agua, el crecimiento y la luz a las
              cuatro islas flotantes de Mendoza mediante curiosidad, saberes y colaboración.
            </p>
            <div class="diploma-stats">
              <div>
                <strong class="mono-num">${worldStats.restoredIslands.length}/4</strong>
                <span>Islas restauradas</span>
              </div>
              <div>
                <strong class="mono-num">${doneChallenges}</strong>
                <span>Desafíos logrados</span>
              </div>
              <div>
                <strong class="mono-num">${state.save.sparks}</strong>
                <span>Chispas de Saber</span>
              </div>
              <div>
                <strong>${state.save.coopUsedOnce ? 'Equipo 2P' : 'Individual'}</strong>
                <span>Modalidad</span>
              </div>
            </div>
            <div class="diploma-seals">
              ${ISLANDS.map((isl) => {
                const ch = ISLAND_CHAPTERS[isl.id];
                const ok = worldStats.restoredIslands.includes(isl.id);
                return `<span class="seal-item ${ok ? 'ok' : ''}">${ok ? '✓ ' : ''}${escapeHtml(ch.restorationSeal)}</span>`;
              }).join('')}
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;">
            <span style="font-size:0.78rem;color:#64748b;">Podés descargar tu diploma o seguir explorando y completando tu colección.</span>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="btn btn-amber" id="btn-download-diploma">Descargar Diploma (SVG)</button>
              <button type="button" class="btn btn-primary" id="btn-finale-continue">Seguir explorando</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-finale-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-finale-continue')?.addEventListener('click', onClose);
  root.querySelector('#btn-download-diploma')?.addEventListener('click', () => {
    const svg = buildDiplomaSvg({
      studentName: name,
      schoolRoom,
      grade,
      sparks: state.save.sparks,
      doneChallenges,
      restoredCount: worldStats.restoredIslands.length,
      coopUsed: state.save.coopUsedOnce,
      dateLabel,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diploma_guardian_oasis_${new Date().toISOString().slice(0, 10)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  });
}
