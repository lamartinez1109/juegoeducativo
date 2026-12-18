/**
 * Narrativa por capítulos, objetivos de sesión y sellos de restauración
 * para Guardianes del Oasis Mágico (DCP Mendoza).
 */

export const ISLAND_CHAPTERS = {
  oasis_esmeralda: {
    chapterNumber: 1,
    chapterTitle: 'Capítulo 1 · El Acequial Dormido',
    elementSymbol: 'Agua y Raíz',
    restorationSeal: 'Sello del Acequial Vivo',
    sealRewardSparks: 40,
    arrivalLine:
      'Las acequias del Oasis perdieron su brillo porque se dispersaron las Chispas de Saber.',
    npcLines: {
      0: '¡Ayudanos, Guardián! Las acequias bajaron su caudal. Resolvé los portales del valle para devolverles agua y vida a los álamos.',
      1: '¡Escuchá ese murmullo! La fuente del Oasis volvió a correr. Seguí con otro portal para hacer florecer la arboleda.',
      2: '¡Mirá cómo crecen los árboles y brillan los senderos! Un último desafío despertará el Faro del Oasis Esmeralda.',
      3: '¡El Oasis Esmeralda brilla otra vez gracias a vos! Ya podés cruzar con fuerza hacia las demás islas de Mendoza.',
    },
    restorationStages: [
      'Acequias bajas · Explorá y activá tu primer portal',
      'Fuente activada · El agua vuelve a correr',
      'Arboleda florecida · Los senderos se iluminan',
      'Oasis restaurado · Sello del Acequial Vivo obtenido',
    ],
  },
  diques_flotantes: {
    chapterNumber: 2,
    chapterTitle: 'Capítulo 2 · La Compuerta de la Luz',
    elementSymbol: 'Energía y Sol',
    restorationSeal: 'Sello de la Energía Limpia',
    sealRewardSparks: 45,
    arrivalLine:
      'Las compuertas del gran dique están quietas; necesitan tus saberes para girar con la luz del sol.',
    npcLines: {
      0: '¡Qué alegría verte en los Diques! La turbina espera energía limpia. Activá los portales para iluminar el lago azul.',
      1: '¡La fuente del dique cobró presión y el agua brilla! Otro desafío hará girar la turbina con toda su fuerza.',
      2: '¡Los paneles solares ya iluminan cada camino! Solo falta un portal para consagrar el Dique Flotante.',
      3: '¡Los Diques Flotantes generan energía limpia para todo el archipiélago! Seguí rumbo a la Cordillera.',
    },
    restorationStages: [
      'Compuertas en reposo · Activá el primer portal',
      'Agua en movimiento · Presión de dique recuperada',
      'Turbina acelerada · Senderos solares encendidos',
      'Dique restaurado · Sello de la Energía Limpia obtenido',
    ],
  },
  desierto_secano: {
    chapterNumber: 3,
    chapterTitle: 'Capítulo 3 · La Memoria Huarpe',
    elementSymbol: 'Viento y Semilla',
    restorationSeal: 'Sello de la Memoria Huarpe',
    sealRewardSparks: 45,
    arrivalLine:
      'El viento cubrió las huellas del secano; cada respuesta despierta la sabiduría ancestral del monte cuyano.',
    npcLines: {
      0: 'El secano parece quieto, pero guarda vida valiosa. Aprendé junto al monte para que vuelva a brotar la jarilla.',
      1: '¡La vertiente oculta volvió a regar la tierra! Un desafío más hará florecer los algarrobos sagrados.',
      2: '¡Las flores doradas y las luces guían el sendero Huarpe! Falta un portal para completar este capítulo.',
      3: '¡La memoria del Secano canta con el viento! Llevás la sabiduría de nuestros antepasados en tu varita.',
    },
    restorationStages: [
      'Huellas cubiertas · Activá tu primer portal',
      'Vertiente abierta · La tierra vuelve a respirar',
      'Jarilla en flor · Algarrobos dando sombra',
      'Secano restaurado · Sello de la Memoria Huarpe obtenido',
    ],
  },
  cordillera_cristal: {
    chapterNumber: 4,
    chapterTitle: 'Capítulo 4 · El Naciente Andino',
    elementSymbol: 'Hielo y Cumbre',
    restorationSeal: 'Sello del Cóndor y las Cumbres',
    sealRewardSparks: 50,
    arrivalLine:
      'En las cumbres nace toda el agua de Mendoza. Al encender estos portales se iluminará el archipiélago completo.',
    npcLines: {
      0: 'Desde aquí bajan los ríos que dan vida a las demás islas. Activá los portales de cristal para despertar el naciente.',
      1: '¡El manantial de deshielo comenzó a fluir hacia abajo! Seguí iluminando las cumbres nevadas.',
      2: '¡Los cristales cantan con la luz del sol andino! Un último desafío coronará todo el Oasis Mágico.',
      3: '¡Mirá el cielo! Todas las islas de Mendoza brillan unidas. Sos Guardián Mayor del Oasis Mágico.',
    },
    restorationStages: [
      'Glaciar en calma · Activá tu primer portal',
      'Deshielo vivo · El naciente vuelve a correr',
      'Cristales encendidos · Luz en las cumbres',
      'Cordillera restaurada · Sello del Cóndor obtenido',
    ],
  },
};

export function getIslandRestorationLevel(islandId, completedPortalIds = [], portalNodes = []) {
  const islandPortals = portalNodes.filter((n) => n.island === islandId);
  if (islandPortals.length === 0) return 0;
  const done = islandPortals.filter((n) => completedPortalIds.includes(n.id)).length;
  return Math.min(3, done);
}

export function getWorldRestorationStats(completedPortalIds = [], portalNodes = []) {
  const totalPortals = portalNodes.length || 12;
  const donePortals = portalNodes.filter((n) => completedPortalIds.includes(n.id)).length;
  const pct = Math.round((donePortals / totalPortals) * 100);
  const restoredIslands = Object.keys(ISLAND_CHAPTERS).filter(
    (id) => getIslandRestorationLevel(id, completedPortalIds, portalNodes) >= 3
  );
  return {
    donePortals,
    totalPortals,
    pct,
    restoredIslands,
    allRestored: restoredIslands.length >= Object.keys(ISLAND_CHAPTERS).length,
  };
}

/**
 * Objetivo dinámico concreto para la sesión actual del estudiante.
 */
export function computeSessionGoal(saveData, sessionChallengesDone = 0, portalNodes = []) {
  const stats = getWorldRestorationStats(saveData.completedPortalIds, portalNodes);

  if (stats.allRestored) {
    return {
      title: 'Aventura principal completada',
      detail: `Restauraste las 4 islas (${stats.donePortals}/${stats.totalPortals} portales). ¡Seguí sumando desafíos de tu grado o abrí tu Diploma!`,
      current: stats.totalPortals,
      target: stats.totalPortals,
      pct: 100,
      done: true,
      actionLabel: 'Ver Diploma',
      actionType: 'finale',
    };
  }

  // Etapa inicial de la sesión: al menos 2 consignas hoy para sentir avance real
  if (sessionChallengesDone < 2 && saveData.completedPortalIds.length < 2) {
    return {
      title: 'Despertá el primer oasis',
      detail: 'Resolvé 2 desafíos hoy para activar la fuente de agua y empezar a hacer crecer árboles.',
      current: sessionChallengesDone,
      target: 2,
      pct: Math.round((sessionChallengesDone / 2) * 100),
      done: false,
    };
  }

  if (saveData.craftedTools.length === 0) {
    return {
      title: 'Abrí un nuevo territorio',
      detail: 'Juntá 2 elementos mágicos y usá la Varita Alquímica [E] para tender tu primer puente.',
      current: Math.min(2, saveData.collectedElementIds.length),
      target: 2,
      pct: Math.round((Math.min(2, saveData.collectedElementIds.length) / 2) * 100),
      done: false,
    };
  }

  // Apuntar a restaurar la próxima isla incompleta
  const nextIslandId = Object.keys(ISLAND_CHAPTERS).find(
    (id) => getIslandRestorationLevel(id, saveData.completedPortalIds, portalNodes) < 3
  );
  if (nextIslandId) {
    const ch = ISLAND_CHAPTERS[nextIslandId];
    const lvl = getIslandRestorationLevel(nextIslandId, saveData.completedPortalIds, portalNodes);
    const shortMap = {
      oasis_esmeralda: 'Oasis Esmeralda',
      diques_flotantes: 'Diques Flotantes',
      desierto_secano: 'Desierto del Secano',
      cordillera_cristal: 'Cordillera de Cristal',
    };
    return {
      title: `Restaurá ${shortMap[nextIslandId]}`,
      detail: `${ch.chapterTitle} · Completá los 3 portales para ganar el ${ch.restorationSeal}.`,
      current: lvl,
      target: 3,
      pct: Math.round((lvl / 3) * 100),
      done: false,
    };
  }

  return {
    title: 'Sesión de exploración',
    detail: `Avanzaste en ${stats.donePortals} de ${stats.totalPortals} portales del archipiélago.`,
    current: stats.donePortals,
    target: stats.totalPortals,
    pct: stats.pct,
    done: false,
  };
}

/**
 * Genera una tarjeta de Diploma en formato SVG descargable (sin librerías externas).
 */
export function buildDiplomaSvg({
  studentName,
  schoolRoom,
  grade,
  sparks,
  doneChallenges,
  restoredCount,
  coopUsed,
  dateLabel,
}) {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f0f9ff"/>
      <stop offset="55%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#ecfdf5"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="50%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="820" fill="url(#bg)"/>
  <rect x="34" y="34" width="1132" height="752" rx="28" fill="#ffffff" stroke="#0f172a" stroke-opacity="0.12" stroke-width="3"/>
  <rect x="52" y="52" width="1096" height="716" rx="20" fill="none" stroke="url(#accent)" stroke-width="5"/>
  <circle cx="600" cy="140" r="46" fill="#fef3c7" stroke="#d97706" stroke-width="4"/>
  <polygon points="600,104 611,128 637,131 618,149 623,174 600,161 577,174 582,149 563,131 589,128" fill="#f59e0b"/>
  <text x="600" y="232" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#0369a1" letter-spacing="2">DIPLOMA DE HONOR · MENDOZA</text>
  <text x="600" y="294" text-anchor="middle" font-family="Georgia, serif" font-size="48" font-weight="700" fill="#0f172a">Guardián Mayor del Oasis Mágico</text>
  <text x="600" y="346" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" fill="#475569">Se reconoce a</text>
  <text x="600" y="416" text-anchor="middle" font-family="Georgia, serif" font-size="52" font-weight="700" fill="#047857">${esc(studentName)}</text>
  <line x1="250" y1="438" x2="950" y2="438" stroke="#cbd5e1" stroke-width="2"/>
  <text x="600" y="482" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#334155">${esc(grade)}° Grado · ${esc(schoolRoom)}</text>
  <text x="600" y="524" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#475569">Por restaurar la vida, el agua y la luz de las islas flotantes de Mendoza</text>
  <g transform="translate(170, 568)">
    <rect x="0" y="0" width="200" height="92" rx="14" fill="#f0f9ff" stroke="#bae6fd" stroke-width="2"/>
    <text x="100" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#0369a1">${esc(restoredCount)}/4</text>
    <text x="100" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#475569">Islas restauradas</text>
  </g>
  <g transform="translate(390, 568)">
    <rect x="0" y="0" width="200" height="92" rx="14" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="2"/>
    <text x="100" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#047857">${esc(doneChallenges)}</text>
    <text x="100" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#475569">Desafíos resueltos</text>
  </g>
  <g transform="translate(610, 568)">
    <rect x="0" y="0" width="200" height="92" rx="14" fill="#fffbeb" stroke="#fde68a" stroke-width="2"/>
    <text x="100" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#b45309">${esc(sparks)}</text>
    <text x="100" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#475569">Chispas de Saber</text>
  </g>
  <g transform="translate(830, 568)">
    <rect x="0" y="0" width="200" height="92" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <text x="100" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#0f172a">${coopUsed ? 'Equipo 2P' : 'Individual'}</text>
    <text x="100" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#475569">Modalidad</text>
  </g>
  <text x="600" y="720" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" fill="#64748b">Guardianes del Oasis Mágico · Diseño Curricular de Mendoza (DCP - DGE 2019) · ${esc(dateLabel)}</text>
</svg>`;
}
