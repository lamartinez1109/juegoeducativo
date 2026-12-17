import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2, Lightbulb, Users, X } from 'lucide-react';
import { CurricularChallenge } from '../types/game';
import { soundFx } from '../utils/soundFx';

interface ChallengeModalProps {
  challenge: CurricularChallenge;
  coopActive: boolean;
  alreadyCompleted: boolean;
  areaProgressLabel?: string;
  hasNextInArea?: boolean;
  onNextInArea?: () => void;
  onComplete: (result: {
    challenge: CurricularChallenge;
    attempts: number;
    hintsUsed: number;
  }) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  challenge,
  coopActive,
  alreadyCompleted,
  areaProgressLabel,
  hasNextInArea,
  onNextInArea,
  onComplete,
  onClose,
}) => {
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [lastWrongIndex, setLastWrongIndex] = useState<number | null>(null);

  useEffect(() => {
    setAttempts(0);
    setHintsUsed(0);
    setShowHint(false);
    setSolved(false);
    setLastWrongIndex(null);
  }, [challenge.id]);

  const handleChoose = (idx: number) => {
    if (solved) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (idx === challenge.correctIndex) {
      soundFx.success();
      setSolved(true);
      setLastWrongIndex(null);
      onComplete({
        challenge,
        attempts: nextAttempts,
        hintsUsed,
      });
    } else {
      // Pedagogía del error (DCP Mendoza): cero Game Over, activamos la "Ventana para aprender"
      soundFx.gentleHint();
      setLastWrongIndex(idx);
      if (!showHint) {
        setShowHint(true);
        setHintsUsed((h) => h + 1);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Encabezado curricular limpio */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-sky-50/70 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-900">
              <span className="rounded-md bg-sky-200/80 px-2 py-0.5">{challenge.area}</span>
              {areaProgressLabel && (
                <span className="font-mono-num rounded-md bg-amber-100 px-2 py-0.5 text-amber-900">
                  {areaProgressLabel}
                </span>
              )}
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-900">
                {challenge.axis}
              </span>
              <span className="text-slate-600">Capacidad: {challenge.capacity}</span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-slate-900">{challenge.title}</h2>
            {challenge.subArea && <p className="text-xs text-slate-500">{challenge.subArea}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            aria-label="Cerrar desafío"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Contexto narrativo mendocino */}
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <BookOpen className="mr-1.5 inline h-4 w-4 text-sky-600" />
            {challenge.storyContext}
          </p>

          {/* Apoyo visual especialmente útil en 1° Ciclo */}
          {challenge.visualCue && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {challenge.visualCue.items.map((item, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-sky-200 bg-white px-3.5 py-2 text-base font-bold text-slate-800 shadow-xs"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {challenge.visualCue.caption && (
                <p className="mt-2 text-xs font-medium text-sky-800">{challenge.visualCue.caption}</p>
              )}
            </div>
          )}

          {/* Consigna principal */}
          <div className="text-lg font-bold leading-snug text-slate-900">{challenge.question}</div>

          {/* Prompt cooperativo si J2 está activo */}
          {coopActive && !solved && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <span className="font-bold">Equipo 2P (Trabajo con otros): </span>
                {challenge.coopPrompt}
              </div>
            </div>
          )}

          {/* Opciones grandes (accesibles para Chromebook trackpad >= 52px) */}
          <div className="space-y-2.5">
            {challenge.options.map((opt, idx) => {
              const isCorrect = solved && idx === challenge.correctIndex;
              const isWrong = lastWrongIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={solved}
                  onClick={() => handleChoose(idx)}
                  className={`ui-pop flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-base font-semibold transition ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : isWrong
                      ? 'border-amber-400 bg-amber-50 text-slate-800'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-500 hover:bg-sky-50/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                </button>
              );
            })}
          </div>

          {/* Ventana para aprender (Pedagogía del Error - sin Game Over) */}
          {showHint && !solved && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">¡Buen intento! Cada error es una ventana para aprender:</p>
                <p className="mt-1 leading-relaxed">{challenge.learningWindowHint}</p>
              </div>
            </div>
          )}

          {/* Botón opcional de pista voluntaria (Aprender a Aprender) */}
          {!showHint && !solved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowHint(true);
                  setHintsUsed((h) => h + 1);
                  soundFx.gentleHint();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Pedir una pista del Guardián
              </button>
            </div>
          )}

          {/* Celebración formativa */}
          {solved && (
            <div className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <Award className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-950">{challenge.celebrationNote}</p>
                  <p className="mt-1 text-xs font-medium text-emerald-800">
                    {alreadyCompleted
                      ? 'Repasaste este portal con éxito (+5 Chispas extra).'
                      : `+${challenge.sparksReward} Chispas de Saber registradas en tu progreso.`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2.5">
                {hasNextInArea && onNextInArea && (
                  <button
                    type="button"
                    onClick={onNextInArea}
                    className="ui-pop inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    Siguiente consigna de {challenge.area}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="ui-pop min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
