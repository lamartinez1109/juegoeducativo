import { CurricularArea, CurricularChallenge, GradeNumber, IslandId } from '../types/game';
import { CURRICULUM_CYCLE_1 } from './curriculumCycle1';
import { CURRICULUM_CYCLE_2 } from './curriculumCycle2';
import { CURRICULUM_CYCLE_3 } from './curriculumCycle3';

/**
 * Banco curricular oficial basado en el DCP para Educación Primaria de Mendoza (DGE 2019).
 * Cobertura completa de 10 consignas por grado y área curricular en los 3 Ciclos (1° a 7° Grado):
 * - 1° Ciclo (1°, 2°, 3°): 6 áreas × 10 consignas = 60 por grado (180 total)
 * - 2° Ciclo (4°, 5°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * - 3° Ciclo (6°, 7°): 7 áreas × 10 consignas = 70 por grado (140 total)
 * Total general: 460 consignas contextualizadas en Mendoza.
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

export function getChallengesForGrade(grade: GradeNumber): CurricularChallenge[] {
  return CURRICULUM_BANK.filter((c) => c.grade === grade);
}

export function getChallengesForGradeAndArea(
  grade: GradeNumber,
  area: CurricularArea
): CurricularChallenge[] {
  return CURRICULUM_BANK.filter((c) => c.grade === grade && c.area === area);
}

/**
 * Devuelve la siguiente consigna dentro de la misma área y grado para que el estudiante
 * pueda avanzar secuencialmente por las 10 consignas del área si lo desea.
 */
export function getNextChallengeInArea(
  grade: GradeNumber,
  area: CurricularArea,
  currentId: string,
  completedIds: string[]
): CurricularChallenge | null {
  const deck = getChallengesForGradeAndArea(grade, area);
  if (deck.length <= 1) return null;

  const currentIdx = deck.findIndex((c) => c.id === currentId);
  // Priorizar la próxima consigna aún no completada después de la actual
  for (let offset = 1; offset < deck.length; offset++) {
    const candidate = deck[(Math.max(0, currentIdx) + offset) % deck.length];
    if (!completedIds.includes(candidate.id) && candidate.id !== currentId) {
      return candidate;
    }
  }
  // Si ya completó todas las de esta área, avanzar igualmente a la siguiente del mazo de 10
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
  completedIds: string[]
): CurricularChallenge {
  const gradeChallenges = getChallengesForGrade(grade);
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
  return gradeChallenges[portalIndexOnIsland % gradeChallenges.length] || CURRICULUM_BANK[0];
}
