/**
 * Ventanas modales nativas del juego (sin React):
 * - Desafío Curricular (diferenciando pistas automáticas vs. pistas solicitadas)
 * - Varita Alquímica del Saber
 * - Mazos por Área Curricular
 * - Misiones y Logros
 * - Diálogo amigable con Guardián NPC
 */
import {
  getAreasForGrade,
  getChallengesForGradeAndArea,
  getNextChallengeInArea,
} from './data/curriculum-bank.js';
import { escapeHtml } from './game-save.js';
import {
  craftToolRecipe,
  getActiveBank,
  getCompletedChallengeIdsForActiveStudent,
  recordChallengeCompletion,
  state,
} from './game-state.js';
import { evaluateAchievements, evaluateQuests } from './quests.js';
import { syncEventsToGoogleSheets } from './sheets-sync.js';
import { soundFx } from './sound-fx.js';
import { ALCHEMY_RECIPES, ELEMENTS } from './world-config.js';

let selectedAlchemyEls = [];
let alchemyFeedback = '';

let challengeRuntime = {
  id: null,
  attempts: 0,
  hintsAuto: 0,
  hintsRequested: 0,
  showHint: false,
  solved: false,
  lastWrongIndex: null,
  rewardSummary: '',
};

function resetChallengeRuntime(ch) {
  challengeRuntime = {
    id: ch.id,
    attempts: 0,
    hintsAuto: 0,
    hintsRequested: 0,
    showHint: false,
    solved: false,
    lastWrongIndex: null,
    rewardSummary: '',
  };
}

export function renderActiveModal(modalRoot, onClose) {
  if (!state.activeModal) {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    return;
  }

  modalRoot.classList.remove('hidden');

  if (state.activeModal === 'challenge' && state.activeChallengeData) {
    renderChallengeModal(modalRoot, onClose);
  } else if (state.activeModal === 'alchemy') {
    renderAlchemyModal(modalRoot, onClose);
  } else if (state.activeModal === 'areas') {
    renderAreasModal(modalRoot, onClose);
  } else if (state.activeModal === 'quests') {
    renderQuestsModal(modalRoot, onClose);
  } else if (state.activeModal === 'npc' && state.activeNpcIsland) {
    renderNpcModal(modalRoot, onClose);
  } else {
    onClose();
  }
}

function renderChallengeModal(root, onClose) {
  const { challenge, portal } = state.activeChallengeData;
  if (challengeRuntime.id !== challenge.id) resetChallengeRuntime(challenge);

  const bank = getActiveBank();
  const grade = Number(state.save.profile.grade);
  const deck = getChallengesForGradeAndArea(grade, challenge.area, bank);
  const pos = deck.findIndex((c) => c.id === challenge.id) + 1;
  const rt = challengeRuntime;

  const cueHtml = challenge.visualCue
    ? `
      <div class="visual-cue-box">
        <div class="visual-cue-items">
          ${challenge.visualCue.items
            .map((it) => `<span class="visual-cue-item">${escapeHtml(it)}</span>`)
            .join('')}
        </div>
        ${
          challenge.visualCue.caption
            ? `<p class="visual-cue-caption">${escapeHtml(challenge.visualCue.caption)}</p>`
            : ''
        }
      </div>`
    : '';

  const optionsHtml = challenge.options
    .map((opt, idx) => {
      const isCorrect = rt.solved && idx === challenge.correctIndex;
      const isWrong = rt.lastWrongIndex === idx;
      const cls = isCorrect ? 'option-btn correct' : isWrong ? 'option-btn wrong' : 'option-btn';
      return `
        <button type="button" class="${cls}" data-opt-idx="${idx}" ${rt.solved ? 'disabled' : ''}>
          <span style="display:flex;align-items:center;gap:12px;">
            <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
            <span>${escapeHtml(opt)}</span>
          </span>
          <span>${isCorrect ? '✔' : ''}</span>
        </button>`;
    })
    .join('');

  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ch-modal-title">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="challenge-meta-row">
              <span class="badge badge-sky">${escapeHtml(challenge.area)}</span>
              ${
                deck.length > 0
                  ? `<span class="badge badge-amber mono-num">Consigna ${pos} de ${deck.length}</span>`
                  : ''
              }
              <span class="badge badge-emerald">${escapeHtml(challenge.axis)}</span>
              <span class="badge badge-slate">Capacidad: ${escapeHtml(challenge.capacity)}</span>
            </div>
            <h2 id="ch-modal-title" class="challenge-title">${escapeHtml(challenge.title)}</h2>
            ${challenge.subArea ? `<p class="challenge-sub">${escapeHtml(challenge.subArea)}</p>` : ''}
          </div>
          <button type="button" class="modal-close" id="btn-modal-close" aria-label="Cerrar desafío">×</button>
        </div>

        <div class="modal-body">
          <div class="challenge-story">📖 ${escapeHtml(challenge.storyContext)}</div>
          ${cueHtml}
          <div class="challenge-question">${escapeHtml(challenge.question)}</div>

          ${
            state.coopActive && !rt.solved
              ? `<div class="coop-banner"><strong>Equipo 2P (Trabajo con otros):</strong> ${escapeHtml(challenge.coopPrompt)}</div>`
              : ''
          }

          <div class="options-list">${optionsHtml}</div>

          ${
            rt.showHint && !rt.solved
              ? `
                <div class="hint-box">
                  <strong>💡 ¡Buen intento! Cada error es una ventana para aprender:</strong>
                  <p>${escapeHtml(challenge.learningWindowHint)}</p>
                </div>`
              : ''
          }

          ${
            !rt.solved
              ? `
                <div class="hint-footer">
                  <span class="attempt-counter mono-num">
                    Intentos: ${rt.attempts} · Pistas automáticas: ${rt.hintsAuto} · Pistas solicitadas: ${rt.hintsRequested}
                  </span>
                  ${
                    !rt.showHint
                      ? `<button type="button" class="btn btn-outline btn-sm" id="btn-request-hint">💡 Pedir pista del Guardián</button>`
                      : ''
                  }
                </div>`
              : `
                <div class="celebration-box">
                  <div>
                    <strong>🏆 ${escapeHtml(challenge.celebrationNote)}</strong>
                    <p class="celebration-meta">${escapeHtml(rt.rewardSummary)}</p>
                  </div>
                  <div class="celebration-actions">
                    ${
                      deck.length > 1
                        ? `<button type="button" class="btn btn-outline" id="btn-next-area">Siguiente consigna de ${escapeHtml(challenge.area)} →</button>`
                        : ''
                    }
                    <button type="button" class="btn btn-primary" id="btn-done-close">Seguir explorando</button>
                  </div>
                </div>`
          }
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-modal-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-done-close')?.addEventListener('click', onClose);

  root.querySelector('#btn-request-hint')?.addEventListener('click', () => {
    if (!rt.showHint) {
      rt.showHint = true;
      rt.hintsRequested += 1;
      soundFx.gentleHint();
      renderChallengeModal(root, onClose);
    }
  });

  root.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (rt.solved) return;
      const idx = Number(btn.getAttribute('data-opt-idx'));
      rt.attempts += 1;

      if (idx === challenge.correctIndex) {
        soundFx.success();
        rt.solved = true;
        rt.lastWrongIndex = null;
        const { record, isFirstTime, sparksEarned } = recordChallengeCompletion({
          challenge,
          portalId: portal?.id || null,
          attempts: rt.attempts,
          hintsAuto: rt.hintsAuto,
          hintsRequested: rt.hintsRequested,
        });
        rt.rewardSummary = isFirstTime
          ? `+${sparksEarned} Chispas de Saber registradas (Intentos: ${record.attempts} · Pistas auto: ${record.hintsAuto} · Solicitadas: ${record.hintsRequested}).`
          : `¡Excelente repaso! (Sin duplicar recompensa de Chispas. Registrado en tu bitácora docente.)`;
        renderChallengeModal(root, onClose);

        // Sincronización en segundo plano sin bloquear al alumno
        if (state.scriptUrl) {
          syncEventsToGoogleSheets(state.scriptUrl, state.events).then((res) => {
            if (res.syncedIds.length > 0) {
              const idSet = new Set(res.syncedIds);
              state.events = state.events.map((e) =>
                idSet.has(e.id) ? { ...e, syncedToSheet: true } : e
              );
            }
          });
        }
      } else {
        soundFx.gentleHint();
        rt.lastWrongIndex = idx;
        if (!rt.showHint) {
          rt.showHint = true;
          rt.hintsAuto += 1;
        }
        renderChallengeModal(root, onClose);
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
            <h2 id="alc-title" class="challenge-title">🪄 La Varita Alquímica del Saber</h2>
            <p class="challenge-sub">Combiná 2 elementos mendocinos para construir herramientas y cruzar entre islas.</p>
          </div>
          <button type="button" class="modal-close" id="btn-alc-close" aria-label="Cerrar varita">×</button>
        </div>

        <div class="modal-body">
          <div>
            <p class="field-label">1. Tus elementos disponibles (clic izquierdo para elegir 2):</p>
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
              ✨ Combinar en Varita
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
                const canCraft = (inv[rec.ingredients[0]] || 0) > 0 && (inv[rec.ingredients[1]] || 0) > 0;
                return `
                  <button type="button" class="recipe-card ${isBuilt ? 'built' : canCraft ? 'ready' : ''}" data-rec-id="${rec.id}">
                    <div style="font-weight:800;font-size:0.86rem;color:#0f172a;">
                      ${isBuilt ? '✅ ' : ''}${escapeHtml(rec.name)}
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
        alchemyFeedback = `Todavía no recolectaste ${ELEMENTS[id].name}. ¡Explorá las islas para juntarlo!`;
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
            <h2 id="areas-title" class="challenge-title">📚 Mazos por Área · ${grade}° Grado</h2>
            <p class="challenge-sub">Elegí cualquier área curricular del DCP Mendoza para resolver sus consignas.</p>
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
                      <span>${allDone ? '✅' : ''}</span>
                    </div>
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:5px;">
                        <span>${allDone ? '¡Completado!' : 'Abrir consignas'}</span>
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

function renderQuestsModal(root, onClose) {
  const doneCount = getCompletedChallengeIdsForActiveStudent().length;
  const quests = evaluateQuests(state.save, doneCount);
  const mainQuests = quests.filter((q) => q.kind === 'main');
  const secQuests = quests.filter((q) => q.kind === 'secondary');
  const achs = evaluateAchievements(state.save, doneCount);

  const renderQ = (q) => `
    <div class="quest-card ${q.done ? 'completed' : ''}">
      <div class="quest-head">
        <div>
          <div class="quest-name">${q.done ? '✅ ' : '🎯 '}${escapeHtml(q.title)}</div>
          <p class="quest-desc">${escapeHtml(q.description)}</p>
        </div>
        <span class="badge ${q.done ? 'badge-solid-emerald' : 'badge-amber'} mono-num">
          +${q.rewardSparks} ✨
        </span>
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
            <h2 id="quests-title" class="challenge-title">🧭 Misiones y Logros del Guardián</h2>
            <p class="challenge-sub">Las recompensas se otorgan una sola vez y quedan guardadas automáticamente.</p>
          </div>
          <button type="button" class="modal-close" id="btn-quests-close" aria-label="Cerrar misiones">×</button>
        </div>

        <div class="modal-body">
          <div>
            <div class="quest-section-title">Misiones Principales</div>
            <div class="quest-list">${mainQuests.map(renderQ).join('')}</div>
          </div>

          <div>
            <div class="quest-section-title">Misiones Secundarias</div>
            <div class="quest-list">${secQuests.map(renderQ).join('')}</div>
          </div>

          <div>
            <div class="quest-section-title">Logros (${achs.filter((a) => a.unlocked).length}/${achs.length})</div>
            <div class="achievements-grid">
              ${achs
                .map(
                  (a) => `
                <div class="achievement-card ${a.unlocked ? 'unlocked' : ''}">
                  <div style="font-size:1.35rem;">${a.icon}</div>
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
}

function renderNpcModal(root, onClose) {
  const isl = state.activeNpcIsland;
  root.innerHTML = `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="npc-title">
      <div class="modal-card modal-card-sm">
        <div class="modal-header">
          <div>
            <span class="badge badge-emerald">${escapeHtml(isl.npcRole)}</span>
            <h2 id="npc-title" class="challenge-title" style="margin-top:6px;">${escapeHtml(isl.npcName)}</h2>
          </div>
          <button type="button" class="modal-close" id="btn-npc-close" aria-label="Cerrar diálogo">×</button>
        </div>
        <div class="modal-body">
          <div class="challenge-story" style="background:#f0f9ff;border-color:#bae6fd;">
            “${escapeHtml(isl.npcGreeting)}”
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-primary" id="btn-npc-ok">¡Gracias, seguir explorando!</button>
          </div>
        </div>
      </div>
    </div>`;

  root.querySelector('#btn-npc-close')?.addEventListener('click', onClose);
  root.querySelector('#btn-npc-ok')?.addEventListener('click', onClose);
}
