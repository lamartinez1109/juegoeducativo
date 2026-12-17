import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CloudUpload,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { getAreasForGrade, getChallengesForGradeAndArea } from '../data/curriculumBank';
import { ISLANDS } from '../data/worldConfig';
import {
  CurricularArea,
  CurricularChallenge,
  CurriculumCustomization,
  FUNDAMENTAL_CAPACITIES,
  GRADE_CYCLE_MAP,
  GradeNumber,
  ProgressEventRecord,
} from '../types/game';
import {
  computeCapacityStats,
  DEFAULT_APPS_SCRIPT_URL,
  exportProgressCsv,
  fetchEventsFromGoogleSheets,
  syncEventsToGoogleSheets,
} from '../utils/sheetsSync';
import { ChallengeEditorModal } from './ChallengeEditorModal';

interface TeacherPanelProps {
  events: ProgressEventRecord[];
  scriptUrl: string;
  activeBank: CurricularChallenge[];
  customization: CurriculumCustomization;
  onUpdateScriptUrl: (url: string) => void;
  onMarkSynced: (ids: string[]) => void;
  onMergeRemoteEvents: (remote: ProgressEventRecord[]) => void;
  onClearLocal: () => void;
  onSaveChallenge: (challenge: CurricularChallenge, isNew: boolean) => void;
  onDeleteChallenge: (challengeId: string) => void;
  onImportCustomization: (next: CurriculumCustomization) => void;
  onResetCustomization: () => void;
  onBack: () => void;
}

const APPS_SCRIPT_SNIPPET = `var SHEET_PROGRESS = 'Progreso_Alumnos';
var SHEET_CAPACITIES = 'Resumen_Capacidades';

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = ss.getSheetByName(SHEET_PROGRESS) || ss.insertSheet(SHEET_PROGRESS);
  if (p.getLastRow() === 0) {
    p.appendRow(['Timestamp','ID_Registro','Alumno','Escuela_Curso','Ciclo','Grado','Isla','Area_Curricular','Capacidad_Fundamental','Eje_Transversal','Desafio_ID','Desafio_Titulo','Estado','Intentos','Ventanas_Aprender_Pistas','Chispas_Ganadas','Modo_Cooperativo_2P']);
  }
  var c = ss.getSheetByName(SHEET_CAPACITIES) || ss.insertSheet(SHEET_CAPACITIES);
  if (c.getLastRow() === 0) {
    c.appendRow(['Ultima_Actualizacion','Alumno','Grado','Comunicacion','Pensamiento_Critico','Resolucion_Problemas','Trabajo_Con_Otros','Compromiso_Responsabilidad','Aprender_A_Aprender','Total_Chispas']);
  }
}

function doPost(e) {
  setupSheets();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = ss.getSheetByName(SHEET_PROGRESS);
  var payload = JSON.parse(e.postData.contents || '{}');
  var events = payload.events || [];
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    p.appendRow([ev.timestamp, ev.id, ev.studentName, ev.schoolRoom, ev.cycle, ev.grade, ev.island, ev.area, ev.capacity, ev.axis, ev.challengeId, ev.challengeTitle, ev.completed ? 'Logrado' : 'En progreso', ev.attempts, ev.hintsUsed, ev.sparksEarned, ev.coopMode ? 'Si (2P)' : 'No (1P)']);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, inserted: events.length })).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  setupSheets();
  var rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PROGRESS).getDataRange().getValues();
  var events = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[2]) continue;
    events.push({ timestamp: r[0], id: r[1], studentName: r[2], schoolRoom: r[3], cycle: Number(r[4]), grade: Number(r[5]), island: r[6], area: r[7], capacity: r[8], axis: r[9], challengeId: r[10], challengeTitle: r[11], completed: r[12] === 'Logrado', attempts: Number(r[13]), hintsUsed: Number(r[14]), sparksEarned: Number(r[15]), coopMode: String(r[16]).indexOf('Si') !== -1 });
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, events: events })).setMimeType(ContentService.MimeType.JSON);
}`;

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  events,
  scriptUrl,
  activeBank,
  customization,
  onUpdateScriptUrl,
  onMarkSynced,
  onMergeRemoteEvents,
  onClearLocal,
  onSaveChallenge,
  onDeleteChallenge,
  onImportCustomization,
  onResetCustomization,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'tracking' | 'bank'>('tracking');
  const [gradeFilter, setGradeFilter] = useState<GradeNumber | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState(scriptUrl);
  const [syncMessage, setSyncMessage] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Estado del Banco de Consignas (CRUD)
  const [bankGradeFilter, setBankGradeFilter] = useState<GradeNumber | 'all'>('all');
  const [bankAreaFilter, setBankAreaFilter] = useState<CurricularArea | 'all'>('all');
  const [bankSearch, setBankSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    challenge: CurricularChallenge | null;
  }>({ open: false, challenge: null });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetBank, setConfirmResetBank] = useState(false);
  const [bankFeedback, setBankFeedback] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredEvents = useMemo(() => {
    return events
      .filter((e) => (gradeFilter === 'all' ? true : e.grade === gradeFilter))
      .filter((e) =>
        searchQuery.trim()
          ? e.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.challengeTitle.toLowerCase().includes(searchQuery.toLowerCase())
          : true
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [events, gradeFilter, searchQuery]);

  const studentsSummary = useMemo(() => {
    const map = new Map<
      string,
      {
        studentName: string;
        schoolRoom: string;
        grade: GradeNumber;
        completedCount: number;
        totalSparks: number;
        hintsUsed: number;
        coopSessions: number;
        areas: Set<string>;
      }
    >();

    for (const ev of filteredEvents) {
      const key = `${ev.studentName}__${ev.grade}`;
      const prev = map.get(key) || {
        studentName: ev.studentName,
        schoolRoom: ev.schoolRoom || 'Sin sección',
        grade: ev.grade,
        completedCount: 0,
        totalSparks: 0,
        hintsUsed: 0,
        coopSessions: 0,
        areas: new Set<string>(),
      };
      if (ev.completed) prev.completedCount += 1;
      prev.totalSparks += ev.sparksEarned;
      prev.hintsUsed += ev.hintsUsed;
      if (ev.coopMode) prev.coopSessions += 1;
      prev.areas.add(ev.area);
      map.set(key, prev);
    }
    return Array.from(map.values());
  }, [filteredEvents]);

  const capacityStats = useMemo(() => computeCapacityStats(filteredEvents), [filteredEvents]);
  const maxCapScore = Math.max(1, ...capacityStats.map((c) => c.score));

  const activeAreaGrade: GradeNumber = gradeFilter === 'all' ? 1 : gradeFilter;

  const areaCoverageForGrade = useMemo(() => {
    const areas = getAreasForGrade(activeAreaGrade);
    return areas.map((area) => {
      const totalChallenges = getChallengesForGradeAndArea(activeAreaGrade, area, activeBank).length;
      const completedUnique = new Set(
        filteredEvents
          .filter((e) => e.grade === activeAreaGrade && e.area === area && e.completed)
          .map((e) => e.challengeId)
      ).size;
      return { area, totalChallenges, done: completedUnique };
    });
  }, [filteredEvents, activeAreaGrade, activeBank]);

  const addedIdsSet = useMemo(
    () => new Set(customization.added.map((c) => c.id)),
    [customization.added]
  );

  const hasCustomChanges =
    customization.added.length > 0 ||
    Object.keys(customization.updated).length > 0 ||
    customization.deletedIds.length > 0;

  const availableBankAreas = useMemo<CurricularArea[]>(() => {
    if (bankGradeFilter !== 'all') {
      return getAreasForGrade(bankGradeFilter);
    }
    const set = new Set<CurricularArea>();
    for (const c of activeBank) set.add(c.area);
    return Array.from(set);
  }, [activeBank, bankGradeFilter]);

  const filteredBankChallenges = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    return activeBank
      .filter((c) => (bankGradeFilter === 'all' ? true : c.grade === bankGradeFilter))
      .filter((c) => (bankAreaFilter === 'all' ? true : c.area === bankAreaFilter))
      .filter((c) => {
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          c.question.toLowerCase().includes(q) ||
          (c.subArea || '').toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q)
        );
      });
  }, [activeBank, bankGradeFilter, bankAreaFilter, bankSearch]);

  const islandNamesById = useMemo(
    () => new Map(ISLANDS.map((isl) => [isl.id, isl.name])),
    []
  );

  const pendingSyncCount = events.filter((e) => !e.syncedToSheet).length;

  const handleSaveAndPush = async () => {
    onUpdateScriptUrl(urlInput);
    setIsSyncing(true);
    setSyncMessage('');
    const res = await syncEventsToGoogleSheets(urlInput.trim(), events);
    if (res.syncedIds.length > 0) {
      onMarkSynced(res.syncedIds);
    }
    setSyncMessage(res.message);
    setIsSyncing(false);
  };

  const handlePullFromSheets = async () => {
    onUpdateScriptUrl(urlInput);
    setIsSyncing(true);
    setSyncMessage('');
    const res = await fetchEventsFromGoogleSheets(urlInput.trim());
    if (res.ok) {
      onMergeRemoteEvents(res.events);
    }
    setSyncMessage(res.message);
    setIsSyncing(false);
  };

  const handleDownloadCsv = () => {
    const csv = exportProgressCsv(filteredEvents);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progreso_oasis_mendoza_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleExportCustomJson = () => {
    const payload = JSON.stringify(customization, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `consignas_personalizadas_mendoza_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBankFeedback('Archivo JSON de personalizaciones exportado para compartir en otras Chromebooks.');
  };

  const handleImportCustomJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (
          !parsed ||
          !Array.isArray(parsed.added) ||
          typeof parsed.updated !== 'object' ||
          parsed.updated === null ||
          !Array.isArray(parsed.deletedIds)
        ) {
          setBankFeedback('El archivo no tiene el formato válido de consignas personalizadas.');
          return;
        }
        onImportCustomization({
          added: parsed.added,
          updated: parsed.updated,
          deletedIds: parsed.deletedIds,
        });
        setBankFeedback(
          `Se importaron cambios: ${parsed.added.length} agregadas, ${Object.keys(parsed.updated).length} modificadas y ${parsed.deletedIds.length} eliminadas.`
        );
      } catch {
        setBankFeedback('No se pudo leer el archivo JSON seleccionado.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al Juego
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Panel Docente · Seguimiento DCP Mendoza (DGE 2019)
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                Progreso por alumno, edición de consignas curriculares y sincronización con Google Sheets
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredEvents.length === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-emerald-600" />
              Exportar CSV
            </button>
            <button
              type="button"
              onClick={() => setShowScriptModal(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-bold text-white hover:bg-sky-800"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Código Google Apps Script (.gs)
            </button>
          </div>
        </div>

        {/* Selector de pestaña del Panel Docente */}
        <div className="mx-auto mt-4 flex max-w-7xl flex-wrap gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('tracking')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
              activeTab === 'tracking'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="h-4 w-4" />
            Seguimiento y Google Sheets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
              activeTab === 'bank'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Banco de Consignas ({activeBank.length})
          </button>
        </div>
      </header>

      {activeTab === 'tracking' ? (
      <main className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Configuración de Google Sheets */}
        <section className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="sheets-url" className="block text-sm font-bold text-slate-800">
                  URL de la Aplicación Web (Google Apps Script)
                </label>
                {urlInput.trim() !== DEFAULT_APPS_SCRIPT_URL && (
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput(DEFAULT_APPS_SCRIPT_URL);
                      onUpdateScriptUrl(DEFAULT_APPS_SCRIPT_URL);
                      setSyncMessage('Se restauró la URL oficial configurada por defecto.');
                    }}
                    className="text-xs font-bold text-sky-700 hover:underline"
                  >
                    Restaurar URL por defecto
                  </button>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Configurada por defecto para guardar y consultar el progreso en Google Sheets (también podés reemplazarla por otra URL de <code className="font-mono text-sky-700">Code.gs</code>).
              </p>
              <input
                id="sheets-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={DEFAULT_APPS_SCRIPT_URL}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isSyncing}
                onClick={handleSaveAndPush}
                className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <CloudUpload className="h-4 w-4" />
                {isSyncing ? 'Sincronizando...' : `Enviar pendientes (${pendingSyncCount})`}
              </button>
              <button
                type="button"
                disabled={isSyncing}
                onClick={handlePullFromSheets}
                className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-sm font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" />
                Traer desde Sheet
              </button>
            </div>
          </div>

          {syncMessage && (
            <p className="mt-3 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-800">
              {syncMessage}
            </p>
          )}
        </section>

        {/* KPIs resumen */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">Estudiantes registrados</div>
            <div className="font-mono-num mt-1 text-3xl font-extrabold text-slate-900">
              {studentsSummary.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">Desafíos logrados</div>
            <div className="font-mono-num mt-1 text-3xl font-extrabold text-emerald-700">
              {filteredEvents.filter((e) => e.completed).length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">Ventanas de aprendizaje (pistas)</div>
            <div className="font-mono-num mt-1 text-3xl font-extrabold text-amber-600">
              {filteredEvents.reduce((acc, e) => acc + e.hintsUsed, 0)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold text-slate-500">Resueltos en equipo 2P</div>
            <div className="font-mono-num mt-1 text-3xl font-extrabold text-sky-700">
              {filteredEvents.filter((e) => e.coopMode).length}
            </div>
          </div>
        </section>

        {/* Filtros por grado y buscador */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold ${
                gradeFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todos los grados
            </button>
            {([1, 2, 3, 4, 5, 6, 7] as GradeNumber[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                  gradeFilter === g
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {g}° Grado
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar alumno o área..."
                className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            {events.length > 0 && (
              <button
                type="button"
                onClick={onClearLocal}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                title="Limpiar registros locales de esta Chromebook"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Limpiar local
              </button>
            )}
          </div>
        </section>

        {/* Dos columnas: 6 Capacidades Fundamentales + Cobertura de Áreas de 1° Grado */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              Articulación de las 6 Capacidades Fundamentales (DCP)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Evidencias acumuladas en desafíos resueltos (incluye trabajo colaborativo 2P)
            </p>
            <div className="mt-4 space-y-3">
              {FUNDAMENTAL_CAPACITIES.map((cap) => {
                const stat = capacityStats.find((s) => s.capacity === cap);
                const val = stat ? stat.score : 0;
                const pct = Math.round((val / maxCapScore) * 100);
                return (
                  <div key={cap}>
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span>{cap}</span>
                      <span className="font-mono-num text-slate-900">{val} pts</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${Math.max(val > 0 ? 8 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              Cobertura por Áreas · {activeAreaGrade}° Grado ({areaCoverageForGrade.reduce((acc, a) => acc + a.totalChallenges, 0)} consignas en {areaCoverageForGrade.length} áreas)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {gradeFilter === 'all'
                ? 'Mostrando 1° Grado por defecto. Seleccioná otro grado arriba para inspeccionar sus áreas.'
                : `Consignas únicas logradas en cada área curricular de ${activeAreaGrade}° Grado.`}
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {areaCoverageForGrade.map((item) => {
                const pct =
                  item.totalChallenges > 0
                    ? Math.round((item.done / item.totalChallenges) * 100)
                    : 0;
                return (
                  <div
                    key={item.area}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                  >
                    <div className="text-xs font-bold text-slate-800">{item.area}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-600">
                      <span>Consignas disponibles: {item.totalChallenges}</span>
                      <span className="font-mono-num font-bold text-emerald-700">
                        {item.done}/{item.totalChallenges} lograda(s)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Resumen por estudiante */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">Trayectoria por Alumno</h2>
          {studentsSummary.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Aún no hay desafíos completados en este filtro. ¡Jugá en cualquier isla o traé registros desde tu Google Sheet!
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                    <th className="py-2.5 pr-4">Alumno</th>
                    <th className="py-2.5 pr-4">Escuela / Sección</th>
                    <th className="py-2.5 pr-4">Grado</th>
                    <th className="py-2.5 pr-4">Portales logrados</th>
                    <th className="py-2.5 pr-4">Ventanas (pistas)</th>
                    <th className="py-2.5 pr-4">Modo 2P</th>
                    <th className="py-2.5">Chispas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentsSummary.map((st, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-bold text-slate-900">{st.studentName}</td>
                      <td className="py-3 pr-4 text-slate-600">{st.schoolRoom}</td>
                      <td className="py-3 pr-4 text-slate-700">{GRADE_CYCLE_MAP[st.grade].label.split('·')[0]}</td>
                      <td className="font-mono-num py-3 pr-4 font-bold text-emerald-700">{st.completedCount}</td>
                      <td className="font-mono-num py-3 pr-4 text-amber-700">{st.hintsUsed}</td>
                      <td className="font-mono-num py-3 pr-4 text-sky-700">{st.coopSessions}</td>
                      <td className="font-mono-num py-3 font-bold text-slate-900">
                        <Sparkles className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
                        {st.totalSparks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Registro detallado */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">Bitácora de Evaluación Formativa</h2>
          {filteredEvents.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Sin registros para mostrar.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 font-bold text-slate-500">
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2 pr-3">Alumno</th>
                    <th className="py-2 pr-3">Grado</th>
                    <th className="py-2 pr-3">Área</th>
                    <th className="py-2 pr-3">Desafío</th>
                    <th className="py-2 pr-3">Capacidad</th>
                    <th className="py-2 pr-3">Intentos / Pistas</th>
                    <th className="py-2 pr-3">Equipo</th>
                    <th className="py-2">Estado Sheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEvents.slice(0, 50).map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50">
                      <td className="font-mono-num py-2.5 pr-3 text-slate-500">
                        {new Date(ev.timestamp).toLocaleDateString('es-AR')}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{ev.studentName}</td>
                      <td className="py-2.5 pr-3">{ev.grade}°</td>
                      <td className="py-2.5 pr-3 text-sky-800">{ev.area}</td>
                      <td className="py-2.5 pr-3 font-medium text-slate-800">{ev.challengeTitle}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{ev.capacity}</td>
                      <td className="font-mono-num py-2.5 pr-3">
                        {ev.attempts} int · {ev.hintsUsed} pistas
                      </td>
                      <td className="py-2.5 pr-3">
                        {ev.coopMode ? (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                            <Users className="h-3 w-3" /> 2P
                          </span>
                        ) : (
                          '1P'
                        )}
                      </td>
                      <td className="py-2.5">
                        {ev.syncedToSheet ? (
                          <span className="font-semibold text-emerald-700">Sincronizado</span>
                        ) : (
                          <span className="font-semibold text-slate-500">Local</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      ) : (
      <main className="mx-auto max-w-7xl space-y-5 p-6">
        {/* Barra superior de acciones del Banco de Consignas */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Gestión de Consignas Curriculares
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Agregá nuevas consignas, modificá textos u opciones, o eliminá consignas. Los cambios quedan guardados localmente y se reflejan de inmediato en el juego.
              </p>
              {hasCustomChanges && (
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-900">
                    +{customization.added.length} agregadas
                  </span>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 text-sky-900">
                    {Object.keys(customization.updated).length} modificadas
                  </span>
                  <span className="rounded-md bg-rose-100 px-2 py-0.5 text-rose-900">
                    {customization.deletedIds.length} eliminadas
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorState({ open: true, challenge: null })}
                className="ui-pop inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Nueva Consigna
              </button>

              <button
                type="button"
                onClick={handleExportCustomJson}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-sky-600" />
                Exportar JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                Importar JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportCustomJson}
                className="hidden"
              />

              {hasCustomChanges && !confirmResetBank && (
                <button
                  type="button"
                  onClick={() => setConfirmResetBank(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar originales
                </button>
              )}

              {hasCustomChanges && confirmResetBank && (
                <div className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1.5">
                  <span className="text-xs font-bold text-rose-900">¿Restaurar las 460 base?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetCustomization();
                      setConfirmResetBank(false);
                      setConfirmDeleteId(null);
                      setBankFeedback('Se restauró el banco curricular original completo (460 consignas).');
                    }}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Sí, restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetBank(false)}
                    className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>

          {bankFeedback && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
              <span>{bankFeedback}</span>
              <button
                type="button"
                onClick={() => setBankFeedback('')}
                className="font-bold text-emerald-700 hover:underline"
              >
                Ocultar
              </button>
            </div>
          )}
        </section>

        {/* Filtros del Banco de Consignas */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBankGradeFilter('all');
                setBankAreaFilter('all');
                setVisibleLimit(30);
              }}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold ${
                bankGradeFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Todos los grados
            </button>
            {([1, 2, 3, 4, 5, 6, 7] as GradeNumber[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setBankGradeFilter(g);
                  const validAreas = getAreasForGrade(g);
                  if (bankAreaFilter !== 'all' && !validAreas.includes(bankAreaFilter)) {
                    setBankAreaFilter('all');
                  }
                  setVisibleLimit(30);
                }}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                  bankGradeFilter === g
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {g}°
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bankAreaFilter}
              onChange={(e) => {
                setBankAreaFilter(e.target.value as CurricularArea | 'all');
                setVisibleLimit(30);
              }}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-800 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">Todas las áreas</option>
              {availableBankAreas.map((ar) => (
                <option key={ar} value={ar}>
                  {ar}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bankSearch}
                onChange={(e) => {
                  setBankSearch(e.target.value);
                  setVisibleLimit(30);
                }}
                placeholder="Buscar título o consigna..."
                className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Lista de Consignas */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1 text-xs font-semibold text-slate-600">
            <span>
              Mostrando {Math.min(visibleLimit, filteredBankChallenges.length)} de{' '}
              <strong className="text-slate-900">{filteredBankChallenges.length}</strong> consigna(s)
            </span>
          </div>

          {filteredBankChallenges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              No hay consignas que coincidan con este filtro. Probá cambiando el grado, el área o agregá una nueva consigna.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredBankChallenges.slice(0, visibleLimit).map((ch) => {
                const isAdded = addedIdsSet.has(ch.id);
                const isModified = !isAdded && Boolean(customization.updated[ch.id]);
                const isDeleting = confirmDeleteId === ch.id;

                return (
                  <article
                    key={ch.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-sky-300"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <span className="rounded-md bg-slate-900 px-2 py-0.5 text-white">
                            {ch.grade}° Grado
                          </span>
                          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-sky-900">
                            {ch.area}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                            {islandNamesById.get(ch.island) || ch.island}
                          </span>
                          {isAdded && (
                            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-white">
                              Nueva
                            </span>
                          )}
                          {isModified && (
                            <span className="rounded-md bg-amber-500 px-2 py-0.5 text-white">
                              Modificada
                            </span>
                          )}
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-amber-700">
                          +{ch.sparksReward} chispas
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">{ch.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">{ch.question}</p>

                      <div className="mt-2.5 space-y-1">
                        {ch.options.map((opt, idx) => {
                          const isCorrect = idx === ch.correctIndex;
                          const letter = idx === 0 ? 'A' : idx === 1 ? 'B' : 'C';
                          return (
                            <div
                              key={idx}
                              className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs ${
                                isCorrect
                                  ? 'bg-emerald-50 font-bold text-emerald-900'
                                  : 'bg-slate-50 text-slate-600'
                              }`}
                            >
                              <span className="font-mono-num font-extrabold">{letter}.</span>
                              <span className="flex-1">{opt}</span>
                              {isCorrect && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-500">
                        {ch.capacity} · {ch.axis}
                      </span>

                      <div className="flex items-center gap-2">
                        {!isDeleting ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                setEditorState({ open: true, challenge: ch });
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-900 hover:bg-sky-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Modificar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(ch.id)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Eliminar
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1">
                            <span className="text-[11px] font-bold text-rose-900">¿Eliminar?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteChallenge(ch.id);
                                setConfirmDeleteId(null);
                                setBankFeedback(`Se eliminó la consigna "${ch.title}".`);
                              }}
                              className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                            >
                              Cancelar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {visibleLimit < filteredBankChallenges.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 30)}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                Mostrar más consignas ({filteredBankChallenges.length - visibleLimit} restantes)
              </button>
            </div>
          )}
        </section>
      </main>
      )}

      {editorState.open && (
        <ChallengeEditorModal
          initialChallenge={editorState.challenge}
          defaultGrade={bankGradeFilter === 'all' ? 1 : bankGradeFilter}
          onSave={(saved, isNew) => {
            onSaveChallenge(saved, isNew);
            setEditorState({ open: false, challenge: null });
            setBankFeedback(
              isNew
                ? `Se agregó la nueva consigna "${saved.title}" en ${saved.grade}° Grado (${saved.area}).`
                : `Se actualizaron los cambios de "${saved.title}".`
            );
          }}
          onClose={() => setEditorState({ open: false, challenge: null })}
        />
      )}

      {/* Modal con código Apps Script Code.gs */}
      {showScriptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Google Apps Script (Code.gs) para Google Sheets
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  También incluido en el repositorio en <code className="font-mono">/public/apps-script/Code.gs</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Cerrar
              </button>
            </div>

            <ol className="mt-4 list-inside list-decimal space-y-1 rounded-xl bg-sky-50 p-4 text-xs text-slate-800">
              <li>Creá una planilla nueva en Google Sheets y abrí <strong>Extensiones → Apps Script</strong>.</li>
              <li>Pegá el código de abajo, guardá y ejecutá <strong>setupSheets</strong> una vez para crear las columnas.</li>
              <li>Elegí <strong>Implementar → Nueva implementación → Aplicación web</strong> (Ejecutar como: <em>Yo</em> · Acceso: <em>Cualquier persona</em>).</li>
              <li>Copiá la URL <code className="font-mono">/exec</code> y pegala arriba en el Panel Docente.</li>
            </ol>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {copiedScript ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                {copiedScript ? '¡Código copiado!' : 'Copiar Code.gs'}
              </button>
            </div>

            <pre className="mt-2 max-h-72 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {APPS_SCRIPT_SNIPPET}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
