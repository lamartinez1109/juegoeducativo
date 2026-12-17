import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  GraduationCap,
  Home,
  Layers,
  LifeBuoy,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { AlchemyModal } from './components/AlchemyModal';
import { ChallengeModal } from './components/ChallengeModal';
import { GameCanvas3D } from './components/GameCanvas3D';
import { MiniMap } from './components/MiniMap';
import { TeacherPanel } from './components/TeacherPanel';
import {
  getAreasForGrade,
  getChallengesForGrade,
  getChallengesForGradeAndArea,
  getEffectiveCurriculumBank,
  getNextChallengeInArea,
  resolvePortalChallenge,
} from './data/curriculumBank';
import { ELEMENTS, ISLANDS, PORTAL_NODES } from './data/worldConfig';
import {
  CraftToolId,
  CurricularArea,
  CurricularChallenge,
  CurriculumCustomization,
  CycleNumber,
  ElementId,
  GRADE_CYCLE_MAP,
  GradeNumber,
  IslandConfig,
  IslandId,
  PortalNode,
  ProgressEventRecord,
  StudentProfile,
} from './types/game';
import {
  getSavedAppsScriptUrl,
  loadCurriculumCustomization,
  loadProgressEvents,
  loadSavedProfile,
  saveCurriculumCustomization,
  saveProfile,
  saveProgressEvents,
  setSavedAppsScriptUrl,
  syncEventsToGoogleSheets,
} from './utils/sheetsSync';
import { soundFx } from './utils/soundFx';

type AppScreen = 'MENU' | 'PLAYING' | 'TEACHER';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('MENU');
  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadSavedProfile<StudentProfile>({
      studentName: '',
      schoolRoom: '1° A · Escuela Mendocina',
      cycle: 1,
      grade: 1,
    })
  );

  // Progreso pedagógico persistente y banco curricular personalizable
  const [events, setEvents] = useState<ProgressEventRecord[]>(() => loadProgressEvents());
  const [scriptUrl, setScriptUrl] = useState<string>(() => getSavedAppsScriptUrl());
  const [curriculumCustom, setCurriculumCustom] = useState<CurriculumCustomization>(() =>
    loadCurriculumCustomization()
  );
  const activeBank = useMemo(
    () => getEffectiveCurriculumBank(curriculumCustom),
    [curriculumCustom]
  );

  // Estado de la partida en el mundo abierto 3D
  const [coopActive, setCoopActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOverview, setCameraOverview] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [sparks, setSparks] = useState(0);
  const [inventory, setInventory] = useState<Record<ElementId, number>>({
    agua_deshielo: 0,
    cristal_solar: 0,
    roca_cordillerana: 0,
    semilla_nativa: 0,
  });
  const [craftedTools, setCraftedTools] = useState<CraftToolId[]>([]);
  const [collectedElementIds, setCollectedElementIds] = useState<string[]>([]);
  const [collectedSparkIds, setCollectedSparkIds] = useState<string[]>([]);
  const [completedPortalIds, setCompletedPortalIds] = useState<string[]>([]);
  const [currentIsland, setCurrentIsland] = useState<IslandConfig>(ISLANDS[0]);
  const [playerPos, setPlayerPos] = useState<{
    x: number;
    z: number;
    p2x?: number;
    p2z?: number;
    yaw: number;
  }>({ x: 10.0, z: 29.5, yaw: 0 });
  const [rescueNonce, setRescueNonce] = useState(0);
  const [jumpNonce, setJumpNonce] = useState(0);

  // Modales y mensajes amigables
  const [alchemyOpen, setAlchemyOpen] = useState(false);
  const [areaBrowserOpen, setAreaBrowserOpen] = useState(false);
  const [activePortalData, setActivePortalData] = useState<{
    portal: PortalNode | null;
    challenge: CurricularChallenge;
  } | null>(null);
  const [npcDialogIsland, setNpcDialogIsland] = useState<IslandConfig | null>(null);
  const [toastMsg, setToastMsg] = useState<string>(
    'Explorá en 3D el Oasis Esmeralda, juntá elementos y acercate a un portal ★ [E]'
  );

  const selectedGradeChallenges = useMemo(
    () => getChallengesForGrade(profile.grade, activeBank),
    [profile.grade, activeBank]
  );

  const selectedGradeAreas = useMemo(
    () => getAreasForGrade(profile.grade),
    [profile.grade]
  );

  const completedChallengeIdsForStudent = useMemo(() => {
    const activeName = profile.studentName.trim() || 'Guardián Invitado';
    return events
      .filter((e) => e.studentName === activeName && e.grade === profile.grade && e.completed)
      .map((e) => e.challengeId);
  }, [events, profile.studentName, profile.grade]);

  const handleSelectCycle = (cycle: CycleNumber) => {
    const defaultGrade: GradeNumber = cycle === 1 ? 1 : cycle === 2 ? 4 : 6;
    const next = { ...profile, cycle, grade: defaultGrade };
    setProfile(next);
    saveProfile(next);
  };

  const handleSelectGrade = (grade: GradeNumber) => {
    const info = GRADE_CYCLE_MAP[grade];
    const next = { ...profile, cycle: info.cycle, grade };
    setProfile(next);
    saveProfile(next);
  };

  const startAdventure = () => {
    const cleanName = profile.studentName.trim() || 'Guardián Invitado';
    const nextProfile = { ...profile, studentName: cleanName };
    setProfile(nextProfile);
    saveProfile(nextProfile);
    setScreen('PLAYING');
    setToastMsg(
      `¡Bienvenido/a ${cleanName}! Movete con WASD, Flechas o Clic · Varita [E] · Sumar 2P [ENTER]`
    );
  };

  const handleCollectElement = (pickupId: string, element: ElementId) => {
    setCollectedElementIds((prev) => (prev.includes(pickupId) ? prev : [...prev, pickupId]));
    setInventory((prev) => ({
      ...prev,
      [element]: (prev[element] || 0) + 1,
    }));
    setToastMsg(`¡Recolectaste ${ELEMENTS[element].name}! Abrí la Varita [E] para combinar 2 elementos.`);
  };

  const handleCollectSpark = (sparkId: string) => {
    setCollectedSparkIds((prev) => (prev.includes(sparkId) ? prev : [...prev, sparkId]));
    setSparks((s) => s + 10);
  };

  const handleCraft = (recipeId: CraftToolId, ingredients: [ElementId, ElementId]) => {
    setInventory((prev) => ({
      ...prev,
      [ingredients[0]]: Math.max(0, (prev[ingredients[0]] || 0) - 1),
      [ingredients[1]]: Math.max(0, (prev[ingredients[1]] || 0) - 1),
    }));
    setCraftedTools((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
    if (recipeId === 'vergel_protector') {
      setSparks((s) => s + 25);
    }
    setToastMsg('¡Creación alquímica completada! Ya podés cruzar el nuevo camino mágico 3D.');
  };

  const handleOpenPortal = (portal: PortalNode, island: IslandId, portalIndexOnIsland: number) => {
    const challenge = resolvePortalChallenge(
      profile.grade,
      island,
      portalIndexOnIsland,
      completedChallengeIdsForStudent,
      activeBank
    );
    setActivePortalData({ portal, challenge });
  };

  const handleOpenAreaDeck = (area: CurricularArea) => {
    const deck = getChallengesForGradeAndArea(profile.grade, area, activeBank);
    if (deck.length === 0) return;
    const firstPending =
      deck.find((c) => !completedChallengeIdsForStudent.includes(c.id)) || deck[0];
    setAreaBrowserOpen(false);
    setActivePortalData({ portal: null, challenge: firstPending });
  };

  const handleNextChallengeInArea = () => {
    if (!activePortalData) return;
    const current = activePortalData.challenge;
    const next = getNextChallengeInArea(
      profile.grade,
      current.area,
      current.id,
      completedChallengeIdsForStudent,
      activeBank
    );
    if (next) {
      setActivePortalData({ portal: activePortalData.portal, challenge: next });
    }
  };

  const handleSaveChallenge = (challenge: CurricularChallenge, isNew: boolean) => {
    setCurriculumCustom((prev) => {
      let next: CurriculumCustomization;
      if (isNew) {
        next = {
          ...prev,
          added: [challenge, ...prev.added],
        };
      } else {
        const isInAdded = prev.added.some((item) => item.id === challenge.id);
        if (isInAdded) {
          next = {
            ...prev,
            added: prev.added.map((item) => (item.id === challenge.id ? challenge : item)),
          };
        } else {
          next = {
            ...prev,
            updated: {
              ...prev.updated,
              [challenge.id]: challenge,
            },
          };
        }
      }
      saveCurriculumCustomization(next);
      return next;
    });
  };

  const handleDeleteChallenge = (challengeId: string) => {
    setCurriculumCustom((prev) => {
      const isInAdded = prev.added.some((item) => item.id === challengeId);
      let next: CurriculumCustomization;
      if (isInAdded) {
        next = {
          ...prev,
          added: prev.added.filter((item) => item.id !== challengeId),
        };
      } else {
        const restUpdated = { ...prev.updated };
        delete restUpdated[challengeId];
        const deletedIds = prev.deletedIds.includes(challengeId)
          ? prev.deletedIds
          : [...prev.deletedIds, challengeId];
        next = {
          ...prev,
          updated: restUpdated,
          deletedIds,
        };
      }
      saveCurriculumCustomization(next);
      return next;
    });
  };

  const handleImportCustomization = (next: CurriculumCustomization) => {
    setCurriculumCustom(next);
    saveCurriculumCustomization(next);
  };

  const handleResetCustomization = () => {
    const empty: CurriculumCustomization = { added: [], updated: {}, deletedIds: [] };
    setCurriculumCustom(empty);
    saveCurriculumCustomization(empty);
  };

  const handleChallengeComplete = async ({
    challenge,
    attempts,
    hintsUsed,
  }: {
    challenge: CurricularChallenge;
    attempts: number;
    hintsUsed: number;
  }) => {
    if (!activePortalData) return;
    const portalId = activePortalData.portal?.id;
    const alreadyDone = portalId
      ? completedPortalIds.includes(portalId)
      : completedChallengeIdsForStudent.includes(challenge.id);
    const earned = alreadyDone ? 5 : challenge.sparksReward;

    if (portalId) {
      setCompletedPortalIds((prev) => (prev.includes(portalId) ? prev : [...prev, portalId]));
    }
    setSparks((s) => s + earned);

    const record: ProgressEventRecord = {
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      studentName: profile.studentName.trim() || 'Guardián Invitado',
      schoolRoom: profile.schoolRoom.trim() || 'Sin sección',
      cycle: profile.cycle,
      grade: profile.grade,
      island: challenge.island,
      area: challenge.area,
      capacity: challenge.capacity,
      axis: challenge.axis,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      completed: true,
      attempts,
      hintsUsed,
      sparksEarned: earned,
      coopMode: coopActive,
      syncedToSheet: false,
    };

    const nextEvents = [...events, record];
    setEvents(nextEvents);
    saveProgressEvents(nextEvents);

    if (scriptUrl) {
      const res = await syncEventsToGoogleSheets(scriptUrl, nextEvents);
      if (res.syncedIds.length > 0) {
        setEvents((curr) => {
          const updated = curr.map((item) =>
            res.syncedIds.includes(item.id) ? { ...item, syncedToSheet: true } : item
          );
          saveProgressEvents(updated);
          return updated;
        });
      }
    }
  };

  const toggleMute = () => {
    const next = !muted;
    soundFx.muted = next;
    setMuted(next);
  };

  if (screen === 'TEACHER') {
    return (
      <TeacherPanel
        events={events}
        scriptUrl={scriptUrl}
        activeBank={activeBank}
        customization={curriculumCustom}
        onUpdateScriptUrl={(url) => {
          setScriptUrl(url);
          setSavedAppsScriptUrl(url);
        }}
        onMarkSynced={(ids) => {
          setEvents((curr) => {
            const updated = curr.map((item) =>
              ids.includes(item.id) ? { ...item, syncedToSheet: true } : item
            );
            saveProgressEvents(updated);
            return updated;
          });
        }}
        onMergeRemoteEvents={(remote) => {
          setEvents((curr) => {
            const byId = new Map<string, ProgressEventRecord>();
            for (const ev of curr) byId.set(ev.id, ev);
            for (const ev of remote) byId.set(ev.id, ev);
            const merged = Array.from(byId.values());
            saveProgressEvents(merged);
            return merged;
          });
        }}
        onClearLocal={() => {
          setEvents([]);
          saveProgressEvents([]);
        }}
        onSaveChallenge={handleSaveChallenge}
        onDeleteChallenge={handleDeleteChallenge}
        onImportCustomization={handleImportCustomization}
        onResetCustomization={handleResetCustomization}
        onBack={() => setScreen('MENU')}
      />
    );
  }

  if (screen === 'MENU') {
    const gradesInCycle = ([1, 2, 3, 4, 5, 6, 7] as GradeNumber[]).filter(
      (g) => GRADE_CYCLE_MAP[g].cycle === profile.cycle
    );

    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <Compass className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Guardianes del Oasis Mágico 3D
                </h1>
                <p className="text-sm font-medium text-slate-600">
                  Fantasía Mendocina · Educación Primaria (DCP Mendoza DGE 2019)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setScreen('TEACHER')}
              className="ui-pop inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs hover:border-sky-500 hover:bg-sky-50"
            >
              <BarChart3 className="h-4 w-4 text-sky-700" />
              Panel Docente · Google Sheets
            </button>
          </header>

          {/* Main Setup Card */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Selector de Ciclo, Grado y Alumno */}
            <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="student-name" className="block text-xs font-bold text-slate-700">
                    Nombre o Apodo del Guardián
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={profile.studentName}
                    onChange={(e) => {
                      const next = { ...profile, studentName: e.target.value };
                      setProfile(next);
                      saveProfile(next);
                    }}
                    placeholder="Ej: Sofía M."
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="school-room" className="block text-xs font-bold text-slate-700">
                    Escuela y División
                  </label>
                  <input
                    id="school-room"
                    type="text"
                    value={profile.schoolRoom}
                    onChange={(e) => {
                      const next = { ...profile, schoolRoom: e.target.value };
                      setProfile(next);
                      saveProfile(next);
                    }}
                    placeholder="Ej: Esc. 1-045 · 1° B"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Step 1: 3 Ciclos */}
              <div>
                <p className="mb-2 text-xs font-bold tracking-wide text-slate-600 uppercase">
                  1. Elegí tu Ciclo Escolar
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {([1, 2, 3] as CycleNumber[]).map((c) => {
                    const active = profile.cycle === c;
                    const sub = c === 1 ? '1°, 2° y 3°' : c === 2 ? '4° y 5°' : '6° y 7°';
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleSelectCycle(c)}
                        className={`ui-pop flex min-h-[62px] flex-col items-start justify-center rounded-2xl border-2 px-3.5 py-2 text-left transition ${
                          active
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400'
                        }`}
                      >
                        <span className="text-sm font-extrabold">{c}° Ciclo</span>
                        <span className="text-xs font-medium opacity-80">{sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: 7 Grados */}
              <div>
                <p className="mb-2 text-xs font-bold tracking-wide text-slate-600 uppercase">
                  2. Elegí tu Grado
                </p>
                <div className="space-y-2.5">
                  {gradesInCycle.map((g) => {
                    const info = GRADE_CYCLE_MAP[g];
                    const active = profile.grade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleSelectGrade(g)}
                        className={`ui-pop flex w-full items-start justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-extrabold">{info.label}</span>
                            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                              {getChallengesForGrade(g, activeBank).length} consignas
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{info.focus}</p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-slate-500">{info.ageLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA Jugar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="text-xs text-slate-600">
                  <GraduationCap className="mr-1 inline h-4 w-4 text-emerald-700" />
                  <strong>{selectedGradeChallenges.length}</strong> consignas activas ({selectedGradeAreas.length}{' '}
                  áreas) para <strong>{profile.grade}° Grado</strong>.
                </div>
                <button
                  type="button"
                  onClick={startAdventure}
                  className="ui-pop inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-emerald-600 px-7 py-3 text-base font-extrabold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Sparkles className="h-5 w-5" />
                  ¡Explorar Mundo 3D ({profile.grade}° Grado)!
                </button>
              </div>
            </div>

            {/* Right: Guía visual de mecánica, 4 Islas y Controles Chromebook */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-slate-900">
                  4 Islas Flotantes 3D de Mendoza
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {ISLANDS.map((isl) => (
                    <div key={isl.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: isl.edgeLight }}
                        />
                        <span className="text-xs font-extrabold text-slate-900">{isl.name}</span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-600">{isl.subtitle}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl bg-amber-50 p-3.5 text-xs text-amber-950">
                  <div className="font-bold">
                    <Wand2 className="mr-1.5 inline h-4 w-4 text-amber-700" />
                    Varita Alquímica del Saber + Cero Game Over
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Juntá Agua de Deshielo, Cristal Solar, Roca y Semilla Nativa. Combinalos de a 2 para
                    construir Botes a Vapor, Puentes Vivos y Faros. Si te equivocás o caés, ¡recibís una{' '}
                    <strong>ventana para aprender</strong> y seguís al instante!
                  </p>
                </div>
              </div>

              {/* Controles Chromebook */}
              <div className="rounded-3xl border border-slate-200/90 bg-slate-900 p-6 text-slate-100 shadow-sm">
                <h2 className="text-base font-extrabold text-white">
                  Controles para Chromebook (Sin clic derecho)
                </h2>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className="font-bold text-sky-300">Jugador 1 (1P)</span>
                    <span className="text-right text-slate-300">
                      WASD o Flechas · Saltar: <strong>Espacio</strong> · Varita/Portal: <strong>E</strong> · Rescate: <strong>R</strong>
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className="font-bold text-amber-300">Jugador 2 (Co-op)</span>
                    <span className="text-right text-slate-300">
                      Sumarse/Salir: <strong>ENTER</strong> · Flechas · Saltar: <strong>M</strong> · Aura/Portal: <strong>K</strong>
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-emerald-300">Trackpad / Mouse</span>
                    <span className="text-right text-slate-300">
                      Clic izquierdo en el suelo 3D para caminar o directo sobre un Portal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN === 'PLAYING'
  const isModalOpen =
    alchemyOpen || areaBrowserOpen || activePortalData !== null || npcDialogIsland !== null;

  const activeAreaDeck = activePortalData
    ? getChallengesForGradeAndArea(profile.grade, activePortalData.challenge.area, activeBank)
    : [];
  const activeAreaPosition = activePortalData
    ? activeAreaDeck.findIndex((c) => c.id === activePortalData.challenge.id) + 1
    : 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-200">
      {/* 3D Viewport 100% libre */}
      <GameCanvas3D
        paused={isModalOpen}
        coopActive={coopActive}
        cameraOverview={cameraOverview}
        craftedTools={craftedTools}
        collectedElementIds={collectedElementIds}
        collectedSparkIds={collectedSparkIds}
        completedPortalIds={completedPortalIds}
        onToggleCoop={setCoopActive}
        onCollectElement={handleCollectElement}
        onCollectSpark={handleCollectSpark}
        onOpenPortal={handleOpenPortal}
        onOpenAlchemy={() => setAlchemyOpen(true)}
        onIslandChange={(isl) => {
          setCurrentIsland(isl);
          setToastMsg(`Llegaste a ${isl.name}: ${isl.subtitle}.`);
        }}
        onPlayerMove={setPlayerPos}
        onStatusToast={setToastMsg}
        onNpcTalk={(isl) => setNpcDialogIsland(isl)}
        rescueTriggerNonce={rescueNonce}
        jumpTriggerNonce={jumpNonce}
      />

      {/* Mapa en miniatura en la esquina superior derecha con marcador de sitio */}
      <MiniMap
        activeIsland={currentIsland}
        playerPos={playerPos}
        craftedTools={craftedTools}
        completedPortalIds={completedPortalIds}
        coopActive={coopActive}
      />

      {/* Top-Left Compact Badge (no backdrop-blur over WebGL) */}
      <div className="pointer-events-auto absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2 shadow-sm">
        <button
          type="button"
          onClick={() => setScreen('MENU')}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
          title="Volver al menú"
        >
          <Home className="h-3.5 w-3.5" />
          Menú
        </button>
        <div className="pr-1">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 sm:text-sm">
            <span>{profile.studentName || 'Guardián'} · {profile.grade}°</span>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
              {currentIsland.name}
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            Portales: <strong className="font-mono-num">{completedPortalIds.length}/{PORTAL_NODES.length}</strong> ·{' '}
            Chispas: <strong className="font-mono-num text-amber-700">{sparks}</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setAreaBrowserOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
          title="Practicar las 10 consignas por área curricular"
        >
          <Layers className="h-3.5 w-3.5" />
          Áreas ({completedChallengeIdsForStudent.length}/{selectedGradeChallenges.length})
        </button>

        <button
          type="button"
          onClick={() => setScreen('TEACHER')}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Docente
        </button>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-3.5 py-1 text-[11px] font-bold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {dockCollapsed ? 'Mostrar controles' : 'Ocultar controles'}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg">
            {/* Mensaje guía */}
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs text-slate-700">
              <div className="font-semibold">
                <BookOpen className="mr-1.5 inline h-4 w-4 text-emerald-600" />
                {toastMsg}
              </div>
              <div className="flex items-center gap-2">
                {Object.values(ELEMENTS).map((el) => (
                  <span
                    key={el.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700"
                    title={el.name}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: el.color }} />
                    {el.shortName} <span className="font-mono-num">{inventory[el.id] || 0}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Botones grandes accesibles para chicos */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAlchemyOpen(true)}
                  className="ui-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-extrabold text-white hover:bg-amber-600"
                >
                  <Wand2 className="h-4 w-4" />
                  Varita Alquímica [E]
                </button>

                <button
                  type="button"
                  onClick={() => setJumpNonce((n) => n + 1)}
                  className="ui-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  <ArrowUp className="h-4 w-4 text-emerald-600" />
                  Saltar [Espacio]
                </button>

                <button
                  type="button"
                  onClick={() => setCameraOverview((v) => !v)}
                  className={`ui-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
                    cameraOverview
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Eye className="h-4 w-4 text-sky-600" />
                  {cameraOverview ? 'Seguir Guardián' : 'Vista Panorámica 3D'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !coopActive;
                    setCoopActive(next);
                    if (next) soundFx.coopJoin();
                    setToastMsg(
                      next
                        ? 'Modo Cooperativo 2P activo: J2 usa Flechas + M (saltar) + K (aura/portal).'
                        : 'Modo 1 Jugador activo. Presioná ENTER para sumar a Jugador 2.'
                    );
                  }}
                  className={`ui-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
                    coopActive
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  {coopActive ? '2P Activo [ENTER]' : 'Sumar 2P [ENTER]'}
                </button>

                <button
                  type="button"
                  onClick={() => setRescueNonce((n) => n + 1)}
                  className="ui-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <LifeBuoy className="h-4 w-4 text-sky-600" />
                  Rescate [R]
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Varita Alquímica */}
      {alchemyOpen && (
        <AlchemyModal
          inventory={inventory}
          craftedTools={craftedTools}
          onCraft={handleCraft}
          onClose={() => setAlchemyOpen(false)}
        />
      )}

      {/* Modal Selector de Áreas (10 consignas por grado y área) */}
      {areaBrowserOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Mazos por Área · {profile.grade}° Grado (DCP Mendoza)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Elegí cualquier área curricular para resolver sus consignas o explorá los portales en el mundo 3D.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAreaBrowserOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
                aria-label="Cerrar selector de áreas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {selectedGradeAreas.map((area) => {
                const deck = getChallengesForGradeAndArea(profile.grade, area, activeBank);
                const doneCount = deck.filter((c) =>
                  completedChallengeIdsForStudent.includes(c.id)
                ).length;
                const allDone = doneCount >= deck.length && deck.length > 0;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => handleOpenAreaDeck(area)}
                    className={`ui-pop flex flex-col justify-between rounded-xl border-2 p-4 text-left transition ${
                      allDone
                        ? 'border-emerald-400 bg-emerald-50/70 hover:bg-emerald-50'
                        : 'border-slate-200 bg-slate-50 hover:border-sky-500 hover:bg-sky-50/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{area}</span>
                      {allDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                    </div>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                        <span>{allDone ? '¡Completado!' : 'Abrir consignas'}</span>
                        <span className="font-mono-num text-emerald-800">
                          {doneCount}/{deck.length}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{
                            width: `${deck.length > 0 ? Math.round((doneCount / deck.length) * 100) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal Desafío Curricular (Evaluación Formativa) */}
      {activePortalData && (
        <ChallengeModal
          challenge={activePortalData.challenge}
          coopActive={coopActive}
          alreadyCompleted={
            activePortalData.portal
              ? completedPortalIds.includes(activePortalData.portal.id)
              : completedChallengeIdsForStudent.includes(activePortalData.challenge.id)
          }
          areaProgressLabel={
            activeAreaDeck.length > 0
              ? `Consigna ${activeAreaPosition} de ${activeAreaDeck.length}`
              : undefined
          }
          hasNextInArea={activeAreaDeck.length > 1}
          onNextInArea={handleNextChallengeInArea}
          onComplete={handleChallengeComplete}
          onClose={() => setActivePortalData(null)}
        />
      )}

      {/* Modal Diálogo Amigable con Guardián NPC */}
      {npcDialogIsland && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="text-xs font-bold text-emerald-700">{npcDialogIsland.npcRole}</div>
            <h3 className="mt-0.5 text-xl font-extrabold text-slate-900">{npcDialogIsland.npcName}</h3>
            <p className="mt-3 rounded-xl bg-sky-50 p-4 text-sm leading-relaxed text-slate-800">
              “{npcDialogIsland.npcGreeting}”
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setNpcDialogIsland(null)}
                className="ui-pop min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
              >
                ¡Gracias, seguir explorando!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
