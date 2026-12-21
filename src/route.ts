import base from '../content/base-camp.json'
import ridge from '../content/ridge.json'

export const bank = [...base, ...ridge]
export const stages = [
  ['Base Camp', 'Calentamiento mixto', 'Alterna vocabulario y gramática. Puedes saltarte este calentamiento y entrar directamente en la ruta.', 'The findings cast doubt on the original theory.'],
  ['Inversión', 'Negative inversion', 'Al anteponer una expresión negativa o restrictiva, coloca el auxiliar antes del sujeto de la oración principal. Si no hay auxiliar, añade do, does o did.', 'Only after sunset did the stars appear.'],
  ['Condicionales', 'Mixed conditionals', 'Localiza primero la condición y después la consecuencia. Pueden pertenecer a tiempos distintos. En un registro formal, had, were o should permiten omitir if mediante inversión.', 'Had I accepted the offer, I would be living abroad now.'],
  ['Modales de pasado', 'Modal perfect', 'Usa modal + have + participio. Must indica deducción, might expresa posibilidad y can’t descarta una explicación. Needn’t have indica que hiciste algo innecesario.', 'You needn’t have waited. I had a key.'],
  ['Paso de montaña', 'Reto de etapa', 'Seis preguntas al azar, dos por tema. Consigue cinco aciertos en la misma ronda para superar el paso. Puedes repetirlo cuando quieras.', '']
]

// Adaptación de shuffle y selectTopic de Ruta de Serigrafía 3.2.1.
export function shuffle<T>(values: T[]) {
  const a = [...values]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function select(stage: number) {
  if (stage === 0) return base.map(q => q.id)
  const pool = stage === 4
    ? [1,2,3].flatMap(group => shuffle(ridge.filter(q => q.challenge && q.group === group)).slice(0,2))
    : ridge.filter(q => !q.challenge && q.group === stage)
  return shuffle(pool.map(q => q.id))
}
