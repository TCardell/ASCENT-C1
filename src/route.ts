import contrasts from '../content/notes.json'
import stories from '../content/reading.json'
import base from '../content/base-camp.json'
import ridge from '../content/ridge.json'

import pass from '../content/pass.json'
import extra from '../content/lessons.json'

import first from '../content/climb1.json'
import second from '../content/climb2.json'
import third from '../content/climb3.json'
import builders from '../content/builders.json'
import expansion from '../content/phases.json'

export type Question = {
  id: string
  type: string
  concept: string
  text: string
  answers: string[]
  why: string
  chapter?: number
  parts?: string[]
  options?: string[]
  root?: string
  keyword?: string
  challenge?: boolean
  group?: number
}
export const chapters = stories.map(({ title, items }, chapter) => ({
  title,
  items: items.map((item, i): Question => ({
    ...item,
    chapter,
    group: chapter * 5 + 1,
    id: 'story-' + (chapter + 1) + '-' + (i + 1),
    concept: title,
    type: 'options' in item ? 'Multiple choice' : 'root' in item ? 'Word formation' : 'Open cloze',
  })),
}))
export const bank: Question[] = [
  ...base,
  ...ridge,
  ...pass,
  ...first,
  ...second,
  ...third,
  ...builders,
  ...chapters.flatMap((t) => t.items),
]
export const byId = new Map(bank.map((q) => [q.id, q]))
export const practice = bank.filter((q) => !q.challenge && q.chapter === undefined)
export const peaks = [
  'La primera cresta',
  'Bosque de niebla',
  'El desfiladero',
  ...expansion.phases.map((p) => p.name),
]
export const topics = [
  'Inversión y modales',
  'Hipótesis y preferencias',
  'Voz y subordinación',
  ...expansion.phases.map((p) => p.topic),
]
export const MIX = peaks.length * 5
export const ERRORS = MIX + 1
export const STARS = MIX + 2
export const REVIEW = MIX + 3
export const BUILD = MIX + 4
export const FREE = MIX + 5
export const ENDLESS = MIX + 6
export const READ = MIX + 7
export const isGoal = (n: number) => n < MIX && n % 5 === 4
export const poolFor = (n: number) =>
  n === 0
    ? base
    : isGoal(n)
      ? bank.filter((q) => q.challenge && q.group !== undefined && q.group > n - 5 && q.group < n)
      : practice.filter((q) => q.group === n)
export const sizeOf = (n: number) => (isGoal(n) ? (n === 4 ? 6 : 8) : poolFor(n).length)
export const threshold = (n: number, size = sizeOf(n)) =>
  isGoal(n) ? (n === 4 ? 5 : 7) : Math.ceil(0.7 * size)
export const normalize = (s: string) => s.trim().toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ')
const forms = (s: string) =>
  normalize(s)
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/n't\b/g, ' not')
    .replace(/'ve\b/g, ' have')
    .replace(/'m\b/g, ' am')
    .replace(/'d (?=rather)/g, ' would ')
    .trim()
export const correct = (q: Question, value: string) =>
  q.answers.some((a) => (q.keyword ? forms(a) === forms(value) : normalize(a) === normalize(value)))
export const sentences = (q: Question) => q.text.split(' / ')
export function completed(q: Question, answer: string) {
  return sentences(q)
    .at(-1)!
    .replace('___', answer)
    .replace(/ (['’](?:d|m|ve) )/g, '$1')
}

export const stages = [
  [
    'Base Camp',
    'Calentamiento mixto',
    'Alterna vocabulario y gramática. Puedes saltarte este calentamiento y entrar directamente en la ruta.',
    'The findings cast doubt on the original theory.',
  ],
  [
    'Inversión',
    'Negative inversion',
    'Al anteponer una expresión negativa o restrictiva, coloca el auxiliar antes del sujeto de la oración principal. Si no hay auxiliar, añade do, does o did.',
    'Only after sunset did the stars appear.',
  ],
  [
    'Condicionales',
    'Mixed conditionals',
    'Localiza primero la condición y después la consecuencia. Pueden pertenecer a tiempos distintos. En un registro formal, had, were o should permiten omitir if mediante inversión.',
    'Had I accepted the offer, I would be living abroad now.',
  ],
  [
    'Modales de pasado',
    'Modal perfect',
    'Usa modal + have + participio. Must indica deducción, might expresa posibilidad y can’t descarta una explicación. Needn’t have indica que hiciste algo innecesario.',
    'You needn’t have waited. I had a key.',
  ],
  [
    'Paso de montaña',
    'Reto de etapa',
    'Seis preguntas al azar, dos por tema. Consigue cinco aciertos en la misma ronda para superar el paso. Puedes repetirlo cuando quieras.',
    '',
  ],
  ...extra,
  ...expansion.phases.flatMap((p, i) => [
    ...expansion.lessons.slice(i * 4, i * 4 + 4),
    [
      p.goal,
      'Reto de fase',
      'Aplica los cuatro temas en ocho preguntas sin pistas. Se seleccionan dos por lección, dando prioridad a las que menos has visto. Supera el reto con siete aciertos.',
      '',
    ],
  ]),
  ['Práctica mixta', 'Mixed', '', ''],
  ['Mis fallos', 'Repaso', '', ''],
  ['Favoritos', 'Colección', '', ''],
  ['Repaso de hoy', 'Memoria', '', ''],
  ['Ordenar frases', 'Taller sin teclado', '', ''],
  ['Entrenamiento', 'Práctica a medida', '', ''],
  ['Endless', 'Sesión continua', '', ''],
  ...chapters.map((c, i) => [c.title, 'Cuaderno de ruta · ' + (i + 1), '', '']),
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

type Seen = { id: string }
function rotated(items: Question[], attempts: Seen[]) {
  const age = new Map(attempts.map((a, i) => [a.id, i]))
  return shuffle(items).sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1))
}
export function select(stage: number, attempts: Seen[] = []) {
  const pool: Question[] = poolFor(stage)
  if (isGoal(stage)) {
    const groups = [...new Set(pool.map((q) => q.group))]
    return shuffle(
      groups.flatMap((g) =>
        rotated(
          pool.filter((q) => q.group === g),
          attempts,
        ).slice(0, 2),
      ),
    ).map((q) => q.id)
  }
  if (stage === 0) return base.map((q) => q.id)
  // Las primeras rondas avanzan desde el reconocimiento hasta la producción.
  const rank = (q: Question) => (q.options ? 0 : q.parts ? 1 : q.keyword ? 3 : 2)
  const items = shuffle(pool)
  if (!attempts.length) items.sort((a, b) => rank(a) - rank(b))
  return items.map((q) => q.id)
}

export function mixedRound(attempts: Seen[]) {
  return shuffle(rotated(practice, attempts).slice(0, 10)).map((q) => q.id)
}

export const notes: Record<number, string[]> = contrasts
