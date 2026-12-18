/**
 * Banco curricular oficial basado en el DCP para Educación Primaria de Mendoza (DGE 2019).
 * Módulo nativo JavaScript (sin React ni TypeScript en tiempo de ejecución).
 * - 1° Ciclo (1°, 2°, 3°): 6 áreas × 10 consignas = 60 por grado (180 total)
 * - 2° Ciclo (4°, 5°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * - 3° Ciclo (6°, 7°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * Total base: 460 consignas contextualizadas en Mendoza.
 */
import { CURRICULUM_CYCLE_1 } from './curriculum-cycle-1.js';
import { CURRICULUM_CYCLE_2 } from './curriculum-cycle-2.js';
import { CURRICULUM_CYCLE_3 } from './curriculum-cycle-3.js';

export const CURRICULUM_BANK = [
  ...CURRICULUM_CYCLE_1,
  ...CURRICULUM_CYCLE_2,
  ...CURRICULUM_CYCLE_3,
];

export const FUNDAMENTAL_CAPACITIES = [
  'Comunicación',
  'Pensamiento Crítico',
  'Resolución de Problemas',
  'Trabajo con otros',
  'Compromiso y Responsabilidad',
  'Aprender a Aprender',
];

export const TRANSVERSAL_AXES = [
  'Cultura del Agua',
  'Yo Amo Mendoza',
  'Energías Renovables',
  'Educación Vial',
  'Alimentación Saludable',
  'Ciudadanía Digital',
  'Convivencia y Cuidado',
];

export const GRADE_CYCLE_MAP = {
  1: {
    cycle: 1,
    label: '1° Grado · Unidad Pedagógica (Tramo 1)',
    shortLabel: '1° Grado',
    ageLabel: '6 años',
    focus: 'Conteo hasta 100/150, sumas/restas simples, palabras con apoyo visual, seres vivos, cuidado del agua y convivencia.',
  },
  2: {
    cycle: 1,
    label: '2° Grado · Unidad Pedagógica (Tramo 2)',
    shortLabel: '2° Grado',
    ageLabel: '7 años',
    focus: 'Números hasta 1.500, figuras planas, flora y fauna nativa (pichiciego, jarilla, guanaco) y educación vial.',
  },
  3: {
    cycle: 1,
    label: '3° Grado · Cierre de 1° Ciclo',
    shortLabel: '3° Grado',
    ageLabel: '8 años',
    focus: 'Números hasta 15.000, multiplicación/reparto, croquis y planos, y circuito del agua en los oasis.',
  },
  4: {
    cycle: 2,
    label: '4° Grado · Inicio de 2° Ciclo',
    shortLabel: '4° Grado',
    ageLabel: '9 años',
    focus: 'Fracciones frecuentes, cuerpos geométricos, pueblos Huarpes, fuerzas magnéticas y reciclaje.',
  },
  5: {
    cycle: 2,
    label: '5° Grado · Cierre de 2° Ciclo',
    shortLabel: '5° Grado',
    ageLabel: '10 años',
    focus: 'Decimales, proporcionalidad, perímetro/área, flotación, potabilización y ciudadanía ecológica.',
  },
  6: {
    cycle: 3,
    label: '6° Grado · Inicio de 3° Ciclo',
    shortLabel: '6° Grado',
    ageLabel: '11 años',
    focus: 'Porcentajes, circuitos eléctricos simples, Constitución, consumo responsable y redes tróficas.',
  },
  7: {
    cycle: 3,
    label: '7° Grado · Cierre de Primaria',
    shortLabel: '7° Grado',
    ageLabel: '12-13 años',
    focus: 'Razones y media/moda/mediana, energías renovables de Mendoza, ordenamiento territorial y ciudadanía digital.',
  },
};

const AREAS_BY_CYCLE = {
  1: [
    'Matemática',
    'Lengua',
    'Ambiente, Cultura y Tecnología',
    'Educación Artística',
    'Educación Física',
    'Lengua Extranjera',
  ],
  2: [
    'Matemática',
    'Lengua',
    'Sociedad, Ambiente y Ciudadanía',
    'Naturaleza, Ambiente y Ciudadanía',
    'Educación Artística',
    'Educación Física',
    'Lengua Extranjera',
  ],
  3: [
    'Matemática',
    'Lengua',
    'Ciencias Sociales y Formación Ética',
    'Ciencias Naturales',
    'Educación Artística',
    'Educación Física',
    'Lengua Extranjera',
  ],
};

export function getCycleForGrade(grade) {
  return grade <= 3 ? 1 : grade <= 5 ? 2 : 3;
}

export function getAreasForGrade(grade) {
  return AREAS_BY_CYCLE[getCycleForGrade(grade)] || AREAS_BY_CYCLE[1];
}

export function getEffectiveCurriculumBank(custom) {
  if (!custom) return CURRICULUM_BANK;
  const deletedSet = new Set(Array.isArray(custom.deletedIds) ? custom.deletedIds : []);
  const updated = custom.updated && typeof custom.updated === 'object' ? custom.updated : {};
  const added = Array.isArray(custom.added) ? custom.added : [];

  const baseMerged = CURRICULUM_BANK.filter((c) => !deletedSet.has(c.id)).map(
    (c) => updated[c.id] || c
  );
  const addedMerged = added
    .filter((c) => c && c.id && !deletedSet.has(c.id))
    .map((c) => updated[c.id] || c);

  return [...addedMerged, ...baseMerged];
}

export function getChallengesForGrade(grade, bank = CURRICULUM_BANK) {
  return bank.filter((c) => Number(c.grade) === Number(grade));
}

export function getChallengesForGradeAndArea(grade, area, bank = CURRICULUM_BANK) {
  return bank.filter((c) => Number(c.grade) === Number(grade) && c.area === area);
}

export function getNextChallengeInArea(
  grade,
  area,
  currentId,
  completedIds = [],
  bank = CURRICULUM_BANK
) {
  const deck = getChallengesForGradeAndArea(grade, area, bank);
  if (deck.length === 0) return null;
  const completedSet = new Set(completedIds);
  const currentIdx = deck.findIndex((c) => c.id === currentId);

  for (let offset = 1; offset <= deck.length; offset++) {
    const idx = (currentIdx + offset) % deck.length;
    const candidate = deck[idx];
    if (!completedSet.has(candidate.id)) return candidate;
  }
  return deck[(currentIdx + 1) % deck.length];
}

/**
 * Mapea el área sugerida por un portal de 1° Ciclo a sus áreas equivalentes en 2° y 3° Ciclo.
 */
export function resolveAreaHintForGrade(areaHint, grade) {
  if (!areaHint) return [];
  const cycle = getCycleForGrade(Number(grade));
  if (areaHint === 'Ambiente, Cultura y Tecnología') {
    if (cycle === 1) return ['Ambiente, Cultura y Tecnología'];
    if (cycle === 2) return ['Naturaleza, Ambiente y Ciudadanía', 'Sociedad, Ambiente y Ciudadanía'];
    return ['Ciencias Naturales', 'Ciencias Sociales y Formación Ética'];
  }
  return [areaHint];
}

export function resolvePortalChallenge(
  grade,
  island,
  portalIndexOnIsland,
  completedIds = [],
  bank = CURRICULUM_BANK,
  areaHint = null
) {
  const gradeList = getChallengesForGrade(grade, bank);
  const completedSet = new Set(completedIds);

  if (areaHint) {
    const allowedAreas = resolveAreaHintForGrade(areaHint, grade);
    const areaPool = gradeList.filter((c) => allowedAreas.includes(c.area));
    if (areaPool.length === 0) {
      return {
        missingArea: true,
        expectedArea: areaHint,
        grade: Number(grade),
      };
    }
    const islandAreaPool = areaPool.filter((c) => c.island === island);
    const chosenPool = islandAreaPool.length > 0 ? islandAreaPool : areaPool;
    const pending = chosenPool.filter((c) => !completedSet.has(c.id));
    if (pending.length > 0) {
      return pending[portalIndexOnIsland % pending.length];
    }
    return chosenPool[portalIndexOnIsland % chosenPool.length];
  }

  const islandPool = gradeList.filter((c) => c.island === island);
  const pool = islandPool.length > 0 ? islandPool : gradeList;
  if (pool.length === 0) return CURRICULUM_BANK[0];

  const pendingInPool = pool.filter((c) => !completedSet.has(c.id));
  if (pendingInPool.length > 0) {
    return pendingInPool[portalIndexOnIsland % pendingInPool.length];
  }
  return pool[portalIndexOnIsland % pool.length];
}
