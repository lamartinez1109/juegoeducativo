import React, { useState } from 'react';
import { Check, Plus, Save, X } from 'lucide-react';
import { getAreasForGrade } from '../data/curriculumBank';
import { ISLANDS } from '../data/worldConfig';
import {
  CurricularArea,
  CurricularChallenge,
  FUNDAMENTAL_CAPACITIES,
  FundamentalCapacity,
  GRADE_CYCLE_MAP,
  GradeNumber,
  IslandId,
  TRANSVERSAL_AXES,
  TransversalAxis,
} from '../types/game';

interface ChallengeEditorModalProps {
  initialChallenge: CurricularChallenge | null;
  defaultGrade: GradeNumber;
  onSave: (challenge: CurricularChallenge, isNew: boolean) => void;
  onClose: () => void;
}

export const ChallengeEditorModal: React.FC<ChallengeEditorModalProps> = ({
  initialChallenge,
  defaultGrade,
  onSave,
  onClose,
}) => {
  const isNew = initialChallenge === null;
  const startingGrade: GradeNumber = initialChallenge?.grade ?? defaultGrade;
  const validAreasForStart = getAreasForGrade(startingGrade);

  const [grade, setGrade] = useState<GradeNumber>(startingGrade);
  const [area, setArea] = useState<CurricularArea>(
    initialChallenge?.area && validAreasForStart.includes(initialChallenge.area)
      ? initialChallenge.area
      : validAreasForStart[0]
  );
  const [island, setIsland] = useState<IslandId>(initialChallenge?.island ?? 'oasis_esmeralda');
  const [axis, setAxis] = useState<TransversalAxis>(initialChallenge?.axis ?? 'Cultura del Agua');
  const [capacity, setCapacity] = useState<FundamentalCapacity>(
    initialChallenge?.capacity ?? 'Resolución de Problemas'
  );
  const [subArea, setSubArea] = useState<string>(initialChallenge?.subArea ?? '');
  const [title, setTitle] = useState<string>(initialChallenge?.title ?? '');
  const [storyContext, setStoryContext] = useState<string>(initialChallenge?.storyContext ?? '');
  const [question, setQuestion] = useState<string>(initialChallenge?.question ?? '');
  const [optionA, setOptionA] = useState<string>(initialChallenge?.options[0] ?? '');
  const [optionB, setOptionB] = useState<string>(initialChallenge?.options[1] ?? '');
  const [optionC, setOptionC] = useState<string>(initialChallenge?.options[2] ?? '');
  const [correctIndex, setCorrectIndex] = useState<0 | 1 | 2>(
    (initialChallenge?.correctIndex as 0 | 1 | 2) ?? 0
  );
  const [learningWindowHint, setLearningWindowHint] = useState<string>(
    initialChallenge?.learningWindowHint ?? ''
  );
  const [celebrationNote, setCelebrationNote] = useState<string>(
    initialChallenge?.celebrationNote ?? ''
  );
  const [coopPrompt, setCoopPrompt] = useState<string>(initialChallenge?.coopPrompt ?? '');
  const [sparksReward, setSparksReward] = useState<number>(
    initialChallenge?.sparksReward ?? (startingGrade <= 3 ? 20 : startingGrade <= 5 ? 30 : 35)
  );
  const [errorMsg, setErrorMsg] = useState<string>('');

  const availableAreas = getAreasForGrade(grade);

  const handleGradeChange = (nextGrade: GradeNumber) => {
    setGrade(nextGrade);
    const nextAreas = getAreasForGrade(nextGrade);
    if (!nextAreas.includes(area)) {
      setArea(nextAreas[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !question.trim() || !optionA.trim() || !optionB.trim() || !optionC.trim()) {
      setErrorMsg('Completá el título, la consigna y las 3 opciones de respuesta (A, B y C).');
      return;
    }

    const cycle = GRADE_CYCLE_MAP[grade].cycle;
    const saved: CurricularChallenge = {
      id:
        initialChallenge?.id ??
        `custom_g${grade}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      grade,
      cycle,
      island,
      area,
      subArea: subArea.trim() || 'Consigna personalizada del docente',
      capacity,
      axis,
      title: title.trim(),
      storyContext:
        storyContext.trim() ||
        'Desafío preparado por tu docente para seguir aprendiendo en los paisajes de Mendoza.',
      question: question.trim(),
      options: [optionA.trim(), optionB.trim(), optionC.trim()],
      correctIndex,
      learningWindowHint:
        learningWindowHint.trim() ||
        'Ventana para aprender: Volvé a leer la consigna con calma y observá cada detalle junto a tu equipo.',
      celebrationNote:
        celebrationNote.trim() || '¡Excelente resolución! Sumaste saberes para cuidar el Oasis.',
      sparksReward: Math.max(5, Math.min(100, Number(sparksReward) || 20)),
      coopPrompt:
        coopPrompt.trim() || 'Dialoguen entre los dos antes de elegir la respuesta.',
      visualCue: initialChallenge?.visualCue,
    };

    onSave(saved, isNew);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-sky-50/70 px-6 py-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {isNew ? 'Agregar Nueva Consigna Curricular' : `Modificar Consigna · ${initialChallenge?.title}`}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Los cambios se aplican inmediatamente en los portales 3D y en los mazos por área.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            aria-label="Cerrar editor de consigna"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">
              {errorMsg}
            </div>
          )}

          {/* Fila 1: Grado, Área, Isla */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Grado</label>
              <select
                value={grade}
                onChange={(e) => handleGradeChange(Number(e.target.value) as GradeNumber)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              >
                {([1, 2, 3, 4, 5, 6, 7] as GradeNumber[]).map((g) => (
                  <option key={g} value={g}>
                    {g}° Grado ({GRADE_CYCLE_MAP[g].cycle}° Ciclo)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Área Curricular</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value as CurricularArea)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              >
                {availableAreas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Isla en el Mapa 3D</label>
              <select
                value={island}
                onChange={(e) => setIsland(e.target.value as IslandId)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              >
                {ISLANDS.map((isl) => (
                  <option key={isl.id} value={isl.id}>
                    {isl.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fila 2: Capacidad, Eje, Chispas */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Capacidad Fundamental</label>
              <select
                value={capacity}
                onChange={(e) => setCapacity(e.target.value as FundamentalCapacity)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              >
                {FUNDAMENTAL_CAPACITIES.map((cap) => (
                  <option key={cap} value={cap}>
                    {cap}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Eje Transversal</label>
              <select
                value={axis}
                onChange={(e) => setAxis(e.target.value as TransversalAxis)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              >
                {TRANSVERSAL_AXES.map((ax) => (
                  <option key={ax} value={ax}>
                    {ax}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Chispas de Recompensa</label>
              <input
                type="number"
                min={5}
                max={100}
                value={sparksReward}
                onChange={(e) => setSparksReward(Number(e.target.value))}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
              />
            </div>
          </div>

          {/* Título y sub-área */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Título de la consigna *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Riego cuidado en la huerta"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Contenido / Subtema</label>
              <input
                type="text"
                value={subArea}
                onChange={(e) => setSubArea(e.target.value)}
                placeholder="Ej: Sumas y restas hasta 100"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Contexto y Pregunta */}
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Contexto narrativo (breve historia mendocina)
            </label>
            <textarea
              rows={2}
              value={storyContext}
              onChange={(e) => setStoryContext(e.target.value)}
              placeholder="Ej: En el patio de la escuela regamos los árboles nativos..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Pregunta / Consigna principal *
            </label>
            <textarea
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Escribí aquí la pregunta o situación problemática..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* 3 Opciones con selector de correcta */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-bold text-slate-800">
              Opciones de respuesta * (marcá cuál es la opción correcta)
            </div>
            {(
              [
                { idx: 0 as const, label: 'A', val: optionA, set: setOptionA },
                { idx: 1 as const, label: 'B', val: optionB, set: setOptionB },
                { idx: 2 as const, label: 'C', val: optionC, set: setOptionC },
              ] as const
            ).map((opt) => {
              const selected = correctIndex === opt.idx;
              return (
                <div key={opt.idx} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(opt.idx)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {opt.label} {selected ? '(Correcta)' : ''}
                  </button>
                  <input
                    type="text"
                    value={opt.val}
                    onChange={(e) => opt.set(e.target.value)}
                    placeholder={`Texto de la opción ${opt.label}...`}
                    className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          {/* Pedagogía del error + celebración + 2P */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Pista formativa ("Ventana para aprender")
              </label>
              <textarea
                rows={2}
                value={learningWindowHint}
                onChange={(e) => setLearningWindowHint(e.target.value)}
                placeholder="Ayuda amigable si el estudiante se equivoca..."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Mensaje de celebración al resolver
              </label>
              <textarea
                rows={2}
                value={celebrationNote}
                onChange={(e) => setCelebrationNote(e.target.value)}
                placeholder="¡Muy bien!..."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Sugerencia para modo cooperativo 2P (opcional)
            </label>
            <input
              type="text"
              value={coopPrompt}
              onChange={(e) => setCoopPrompt(e.target.value)}
              placeholder="Ej: Conversen entre los dos antes de responder..."
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              {isNew ? <Plus className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {isNew ? 'Agregar Consigna' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
