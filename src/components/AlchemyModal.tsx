import React, { useState } from 'react';
import { Sparkles, Wand2, X, CheckCircle2 } from 'lucide-react';
import { ALCHEMY_RECIPES, ELEMENTS } from '../data/worldConfig';
import { CraftToolId, ElementId } from '../types/game';
import { soundFx } from '../utils/soundFx';

interface AlchemyModalProps {
  inventory: Record<ElementId, number>;
  craftedTools: CraftToolId[];
  onCraft: (recipeId: CraftToolId, ingredients: [ElementId, ElementId]) => void;
  onClose: () => void;
}

export const AlchemyModal: React.FC<AlchemyModalProps> = ({
  inventory,
  craftedTools,
  onCraft,
  onClose,
}) => {
  const [selected, setSelected] = useState<ElementId[]>([]);
  const [feedback, setFeedback] = useState<string>('');

  const elementList = Object.values(ELEMENTS);

  const toggleElement = (id: ElementId) => {
    setFeedback('');
    if (selected.includes(id)) {
      setSelected(selected.filter((s) => s !== id));
      return;
    }
    if ((inventory[id] || 0) <= 0) {
      setFeedback(`Todavía no recolectaste ${ELEMENTS[id].name}. ¡Explorá las islas para juntarlo!`);
      return;
    }
    if (selected.length < 2) {
      setSelected([...selected, id]);
    } else {
      setSelected([selected[1], id]);
    }
  };

  const tryCombine = () => {
    if (selected.length !== 2) return;
    const [a, b] = selected;
    const match = ALCHEMY_RECIPES.find(
      (r) =>
        (r.ingredients[0] === a && r.ingredients[1] === b) ||
        (r.ingredients[0] === b && r.ingredients[1] === a)
    );
    if (!match) {
      soundFx.gentleHint();
      setFeedback('Esa mezcla aún no forma una herramienta. Probá otra combinación de las recetas abajo.');
      return;
    }
    if (craftedTools.includes(match.id) && match.id !== 'vergel_protector') {
      setFeedback(`Ya creaste "${match.name}" y su camino mágico está activo.`);
      return;
    }
    soundFx.craft();
    onCraft(match.id, [a, b]);
    setSelected([]);
    setFeedback(match.effectText);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/55 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">La Varita Alquímica del Saber</h2>
              <p className="text-sm text-slate-600">
                Elegí 2 elementos mendocinos para construir herramientas y cruzar entre islas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            aria-label="Cerrar varita"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Selector de 4 elementos */}
          <div>
            <p className="mb-2.5 text-sm font-semibold text-slate-700">1. Tus elementos disponibles (clic izquierdo para elegir 2):</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {elementList.map((el) => {
                const count = inventory[el.id] || 0;
                const isSelected = selected.includes(el.id);
                return (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => toggleElement(el.id)}
                    className={`ui-pop flex min-h-[96px] flex-col items-start justify-between rounded-xl border-2 p-3 text-left ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50'
                        : count > 0
                        ? 'border-slate-200 bg-slate-50 hover:border-sky-400'
                        : 'border-slate-100 bg-slate-50/50 opacity-60'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className="inline-block h-4 w-4 rounded-full"
                        style={{ backgroundColor: el.color }}
                      />
                      <span className="font-mono-num text-xs font-bold text-slate-700">×{count}</span>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{el.name}</div>
                      <div className="text-[11px] leading-tight text-slate-500">{el.shortName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botón de combinación */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl bg-sky-50 px-4 py-3 sm:flex-row">
            <div className="text-sm font-medium text-slate-700">
              {selected.length === 0 && 'Seleccioná 2 elementos arriba para combinarlos.'}
              {selected.length === 1 && `Elegido: ${ELEMENTS[selected[0]].name}. Falta 1 elemento más.`}
              {selected.length === 2 &&
                `Mezcla lista: ${ELEMENTS[selected[0]].shortName} + ${ELEMENTS[selected[1]].shortName}`}
            </div>
            <button
              type="button"
              disabled={selected.length !== 2}
              onClick={tryCombine}
              className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Sparkles className="h-4 w-4" />
              Combinar en Varita
            </button>
          </div>

          {feedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              {feedback}
            </div>
          )}

          {/* Libro de Recetas Alquímicas */}
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">2. Recetario del Guardián:</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ALCHEMY_RECIPES.map((rec) => {
                const isBuilt = craftedTools.includes(rec.id);
                const canCraftNow =
                  (inventory[rec.ingredients[0]] || 0) > 0 &&
                  (inventory[rec.ingredients[1]] || 0) > 0;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      if (canCraftNow) {
                        setSelected(rec.ingredients);
                      } else {
                        setFeedback(`Necesitás juntar ${ELEMENTS[rec.ingredients[0]].shortName} y ${ELEMENTS[rec.ingredients[1]].shortName} en el mapa.`);
                      }
                    }}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                      isBuilt
                        ? 'border-emerald-300 bg-emerald-50/70'
                        : canCraftNow
                        ? 'border-amber-300 bg-white hover:bg-amber-50/40'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        {isBuilt && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {rec.name}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-slate-600">
                        {ELEMENTS[rec.ingredients[0]].shortName} + {ELEMENTS[rec.ingredients[1]].shortName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{rec.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
