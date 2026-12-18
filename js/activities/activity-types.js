/**
 * Tipos de actividades educativas de Guardianes del Oasis Mágico 2.0.
 * Centraliza identificadores, etiquetas pedagógicas e instrucciones cortas.
 */

export const ACTIVITY_TYPES = {
  multiple_choice: {
    id: 'multiple_choice',
    label: 'Desafío de elección',
    instruction: 'Leé con calma y elegí la opción correcta.',
    badge: 'Opción múltiple',
  },
  match: {
    id: 'match',
    label: 'Conectar parejas',
    instruction: 'Tocá una tarjeta de la izquierda y unila con su pareja de la derecha.',
    badge: 'Relacionar',
  },
  order: {
    id: 'order',
    label: 'Ordenar secuencia',
    instruction: 'Colocá la respuesta correcta en el Puesto 1 para completar la secuencia.',
    badge: 'Ordenar',
  },
  complete: {
    id: 'complete',
    label: 'Completar el saber',
    instruction: 'Elegí la pieza que falta para completar correctamente la frase o el cálculo.',
    badge: 'Completar',
  },
  classify: {
    id: 'classify',
    label: 'Clasificar elementos',
    instruction: 'Ubicá la ficha en el cofre correcto: “Verdadero / Pertenece” o “Descartar”.',
    badge: 'Clasificar',
  },
  visual_lab: {
    id: 'visual_lab',
    label: 'Laboratorio interactivo',
    instruction: 'Ajustá el control visual hasta alcanzar el valor exacto y comprobá.',
    badge: 'Experimentar',
  },
  true_false: {
    id: 'true_false',
    label: 'Verdadero o falso',
    instruction: 'Leé la afirmación y elegí si es Verdadera o Falsa.',
    badge: 'V o F',
  },
};

export function getActivityTypeMeta(typeId) {
  return ACTIVITY_TYPES[typeId] || ACTIVITY_TYPES.multiple_choice;
}
