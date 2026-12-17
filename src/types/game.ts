export type CycleNumber = 1 | 2 | 3;
export type GradeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type FundamentalCapacity =
  | 'Comunicación'
  | 'Pensamiento Crítico'
  | 'Resolución de Problemas'
  | 'Trabajo con otros'
  | 'Compromiso y Responsabilidad'
  | 'Aprender a Aprender';

export type CurricularArea =
  | 'Matemática'
  | 'Lengua'
  | 'Ambiente, Cultura y Tecnología'
  | 'Educación Artística'
  | 'Educación Física'
  | 'Lengua Extranjera'
  | 'Sociedad, Ambiente y Ciudadanía'
  | 'Naturaleza, Ambiente y Ciudadanía'
  | 'Ciencias Sociales y Formación Ética'
  | 'Ciencias Naturales';

export type TransversalAxis =
  | 'Cultura del Agua'
  | 'Yo Amo Mendoza'
  | 'Energías Renovables'
  | 'Educación Vial'
  | 'Alimentación Saludable'
  | 'Ciudadanía Digital'
  | 'Convivencia y Cuidado';

export type IslandId =
  | 'oasis_esmeralda'
  | 'diques_flotantes'
  | 'desierto_secano'
  | 'cordillera_cristal';

export type ElementId =
  | 'agua_deshielo'
  | 'cristal_solar'
  | 'roca_cordillerana'
  | 'semilla_nativa';

export type CraftToolId =
  | 'bote_vapor'
  | 'puente_vivo'
  | 'faro_andino'
  | 'vergel_protector';

export interface ElementMeta {
  id: ElementId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  accent: string;
}

export interface AlchemyRecipe {
  id: CraftToolId;
  name: string;
  ingredients: [ElementId, ElementId];
  unlocksBridgeId?: string;
  description: string;
  effectText: string;
  color: string;
}

export interface ChallengeVisualCue {
  kind: 'blocks' | 'coins' | 'syllables' | 'plants' | 'colors' | 'sound' | 'directions' | 'english' | 'fractions' | 'circuit' | 'stats';
  items: string[];
  caption?: string;
}

export interface CurricularChallenge {
  id: string;
  grade: GradeNumber;
  cycle: CycleNumber;
  island: IslandId;
  area: CurricularArea;
  subArea?: string;
  capacity: FundamentalCapacity;
  axis: TransversalAxis;
  title: string;
  storyContext: string;
  question: string;
  visualCue?: ChallengeVisualCue;
  options: string[];
  correctIndex: number;
  learningWindowHint: string; // Pedagogía del error ("ventana para aprender")
  celebrationNote: string;
  sparksReward: number;
  coopPrompt: string; // Sugerencia de diálogo cuando juega el Jugador 2
}

export interface IslandConfig {
  id: IslandId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  topColor: string;
  edgeLight: string;
  edgeDark: string;
  accentColor: string;
  npcName: string;
  npcRole: string;
  npcGreeting: string;
  unlockTool?: CraftToolId;
  unlockHint?: string;
}

export interface BridgeConfig {
  id: string;
  fromIsland: IslandId;
  toIsland: IslandId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  requiredTool?: CraftToolId;
  kind: 'water_canal' | 'living_vine' | 'light_crystal';
  label: string;
}

export interface PortalNode {
  id: string;
  island: IslandId;
  x: number;
  y: number;
  label: string;
  areaHint?: CurricularArea;
}

export interface ElementalPickup {
  id: string;
  element: ElementId;
  island: IslandId;
  x: number;
  y: number;
}

export interface SparkPickup {
  id: string;
  island: IslandId;
  x: number;
  y: number;
}

export interface ProgressEventRecord {
  id: string;
  timestamp: string;
  studentName: string;
  schoolRoom: string;
  cycle: CycleNumber;
  grade: GradeNumber;
  island: IslandId;
  area: CurricularArea;
  capacity: FundamentalCapacity;
  axis: TransversalAxis;
  challengeId: string;
  challengeTitle: string;
  completed: boolean;
  attempts: number;
  hintsUsed: number;
  sparksEarned: number;
  coopMode: boolean;
  syncedToSheet?: boolean;
}

export interface StudentProfile {
  studentName: string;
  schoolRoom: string;
  cycle: CycleNumber;
  grade: GradeNumber;
}

export interface CurriculumCustomization {
  added: CurricularChallenge[];
  updated: Record<string, CurricularChallenge>;
  deletedIds: string[];
}

export const FUNDAMENTAL_CAPACITIES: FundamentalCapacity[] = [
  'Comunicación',
  'Pensamiento Crítico',
  'Resolución de Problemas',
  'Trabajo con otros',
  'Compromiso y Responsabilidad',
  'Aprender a Aprender',
];

export const TRANSVERSAL_AXES: TransversalAxis[] = [
  'Cultura del Agua',
  'Yo Amo Mendoza',
  'Energías Renovables',
  'Educación Vial',
  'Alimentación Saludable',
  'Ciudadanía Digital',
  'Convivencia y Cuidado',
];

export const GRADE_CYCLE_MAP: Record<GradeNumber, { cycle: CycleNumber; label: string; ageLabel: string; focus: string }> = {
  1: {
    cycle: 1,
    label: '1° Grado · Unidad Pedagógica (Tramo 1)',
    ageLabel: '6 años',
    focus: '10 consignas por área (60 en total): Matemática, Lengua, Ambiente, Artística, Ed. Física e Inglés',
  },
  2: {
    cycle: 1,
    label: '2° Grado · Unidad Pedagógica (Tramo 2)',
    ageLabel: '7 años',
    focus: 'Números hasta 1.500, figuras planas, flora y fauna nativa (pichiciego, jarilla, guanaco) y educación vial',
  },
  3: {
    cycle: 1,
    label: '3° Grado · Cierre de 1° Ciclo',
    ageLabel: '8 años',
    focus: 'Números hasta 15.000, multiplicación/reparto, croquis y planos, circuito del agua en oasis',
  },
  4: {
    cycle: 2,
    label: '4° Grado · Inicio de 2° Ciclo',
    ageLabel: '9 años',
    focus: 'Fracciones frecuentes, cuerpos geométricos, pueblos Huarpes, fuerzas magnéticas y reciclaje',
  },
  5: {
    cycle: 2,
    label: '5° Grado · Cierre de 2° Ciclo',
    ageLabel: '10 años',
    focus: 'Decimales, proporcionalidad, perímetro/área, flotación, potabilización y ciudadanía ecológica',
  },
  6: {
    cycle: 3,
    label: '6° Grado · Inicio de 3° Ciclo',
    ageLabel: '11 años',
    focus: 'Porcentajes, circuitos eléctricos simples, Constitución, consumo responsable y redes tróficas',
  },
  7: {
    cycle: 3,
    label: '7° Grado · Cierre de Primaria',
    ageLabel: '12-13 años',
    focus: 'Razones y media/moda/mediana, energías renovables de Mendoza, ordenamiento territorial y ciudadanía digital',
  },
};
