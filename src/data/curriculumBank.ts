import {
  CurricularArea,
  CurricularChallenge,
  CurriculumCustomization,
  GradeNumber,
  IslandId,
} from '../types/game';
import { CURRICULUM_CYCLE_1 } from './curriculumCycle1';
import { CURRICULUM_CYCLE_2 } from './curriculumCycle2';
import { CURRICULUM_CYCLE_3 } from './curriculumCycle3';

/**
 * Banco curricular oficial basado en el DCP para Educación Primaria de Mendoza (DGE 2019).
 * - 1° Ciclo (1°, 2°, 3°): 6 áreas × 10 consignas = 60 por grado (180 total)
 * - 2° Ciclo (4°, 5°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * - 3° Ciclo (6°, 7°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * Total base: 460 consignas contextualizadas en Mendoza, combinables con altas, bajas y
 * modificaciones realizadas desde el Panel Docente.
 */
export const CURRICULUM_BANK: CurricularChallenge[] = [
  ...CURRICULUM_CYCLE_1,
  ...CURRICULUM_CYCLE_2,
  ...CURRICULUM_CYCLE_3,
];

const AREAS_BY_CYCLE: Record<1 | 2 | 3, CurricularArea[]> = {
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

export function getAreasForGrade(grade: GradeNumber): CurricularArea[] {
  const cycle: 1 | 2 | 3 = grade <= 3 ? 1 : grade <= 5 ? 2 : 3;
  return AREAS_BY_CYCLE[cycle];
}

export function getEffectiveCurriculumBank(
  custom?: CurriculumCustomization
): CurricularChallenge[] {
  if (!custom) return CURRICULUM_BANK;
  const deletedSet = new Set(custom.deletedIds);
  const baseMerged = CURRICULUM_BANK.filter((c) => !deletedSet.has(c.id)).map(
    (c) => custom.updated[c.id] || c
  );
  const addedMerged = custom.added
    .filter((c) => !deletedSet.has(c.id))
    .map((c) => custom.updated[c.id] || c);
  return [...addedMerged, ...baseMerged];
}

export function getChallengesForGrade(
  grade: GradeNumber,
  bank: CurricularChallenge[] = CURRICULUM_BANK
): CurricularChallenge[] {
  return bank.filter((c) => c.grade === grade);
}

export function getChallengesForGradeAndArea(
  grade: GradeNumber,
  area: CurricularArea,
  bank: CurricularChallenge[] = CURRICULUM_BANK
): CurricularChallenge[] {
  return bank.filter((c) => c.grade === grade && c.area === area);
}

/**
 * Devuelve la siguiente consigna dentro de la misma área y grado para que el estudiante
 * pueda avanzar secuencialmente por las consignas del área si lo desea.
 */
export function getNextChallengeInArea(
  grade: GradeNumber,
  area: CurricularArea,
  currentId: string,
  completedIds: string[],
  bank: CurricularChallenge[] = CURRICULUM_BANK
): CurricularChallenge | null {
  const deck = getChallengesForGradeAndArea(grade, area, bank);
  if (deck.length <= 1) return null;

  const currentIdx = deck.findIndex((c) => c.id === currentId);
  for (let offset = 1; offset < deck.length; offset++) {
    const candidate = deck[(Math.max(0, currentIdx) + offset) % deck.length];
    if (!completedIds.includes(candidate.id) && candidate.id !== currentId) {
      return candidate;
    }
  }
  return deck[(Math.max(0, currentIdx) + 1) % deck.length];
}

/**
 * Asigna el mejor desafío de `grade` para un portal específico de una isla,
 * priorizando consignas aún no completadas de esa isla y rotando limpiamente entre ellas.
 */
export function resolvePortalChallenge(
  grade: GradeNumber,
  island: IslandId,
  portalIndexOnIsland: number,
  completedIds: string[],
  bank: CurricularChallenge[] = CURRICULUM_BANK
): CurricularChallenge {
  const gradeChallenges = getChallengesForGrade(grade, bank);
  const islandMatches = gradeChallenges.filter((c) => c.island === island);

  if (islandMatches.length > 0) {
    const uncompletedOnIsland = islandMatches.filter((c) => !completedIds.includes(c.id));
    if (uncompletedOnIsland.length > 0) {
      return uncompletedOnIsland[portalIndexOnIsland % uncompletedOnIsland.length];
    }
    return islandMatches[portalIndexOnIsland % islandMatches.length];
  }

  const uncompleted = gradeChallenges.filter((c) => !completedIds.includes(c.id));
  if (uncompleted.length > 0) {
    return uncompleted[portalIndexOnIsland % uncompleted.length];
  }
  return gradeChallenges[portalIndexOnIsland % gradeChallenges.length] || bank[0] || CURRICULUM_BANK[0];
}
