import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CloudUpload,
  Copy,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { getAreasForGrade, getChallengesForGradeAndArea } from '../data/curriculumBank';
import {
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

interface TeacherPanelProps {
  events: ProgressEventRecord[];
  scriptUrl: string;
  onUpdateScriptUrl: (url: string) => void;
  onMarkSynced: (ids: string[]) => void;
  onMergeRemoteEvents: (remote: ProgressEventRecord[]) => void;
  onClearLocal: () => void;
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
  onUpdateScriptUrl,
  onMarkSynced,
  onMergeRemoteEvents,
  onClearLocal,
  onBack,
}) => {
  const [gradeFilter, setGradeFilter] = useState<GradeNumber | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState(scriptUrl);
  const [syncMessage, setSyncMessage] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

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
      const totalChallenges = getChallengesForGradeAndArea(activeAreaGrade, area).length;
      const completedUnique = new Set(
        filteredEvents
          .filter((e) => e.grade === activeAreaGrade && e.area === area && e.completed)
          .map((e) => e.challengeId)
      ).size;
      return { area, totalChallenges, done: completedUnique };
    });
  }, [filteredEvents, activeAreaGrade]);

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
                Progreso por alumno, áreas curriculares, 6 Capacidades Fundamentales y sincronización con Google Sheets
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
      </header>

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
              Cobertura por Áreas · {activeAreaGrade}° Grado ({areaCoverageForGrade.length} áreas × 10 consignas)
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
