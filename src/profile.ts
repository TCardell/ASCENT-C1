import { validateExam, type Draft } from './assessment'
import { bank, MIX, READ, chapters, ENDLESS, poolFor, practice, sizeOf } from './route'
export type Attempt = {
  guess?: boolean
  help?: boolean
  id: string
  answer: string
  ok: boolean
  at: number
}
export type Session = { reveal: boolean; queue: string[]; results: Attempt[]; history: Attempt[] }
export type Round = Session & {
  choices?: Record<string, string[]>
  best?: number
  bestSize?: number
  hint?: boolean
  review?: boolean
}
export type Profile = {
  exam?: Draft
  rounds: Record<number, Round>
  active: number | null
  lastStop?: number
  stars?: string[]
  flags?: string[]
}

const modes = [
  'mixed',
  'errors',
  'stars',
  'review',
  'build',
  'custom',
  'endless',
  ...chapters.map((_, n) => 'story-' + (n + 1)),
]
const storageId = (n: number) => (n < MIX ? 'route-' + n : modes[n - MIX])
export function snapshot(profile: Profile) {
  const rounds = Object.fromEntries(
    Object.entries(profile.rounds).map(([id, r]) => [storageId(Number(id)), r]),
  )
  return {
    app: 'ASCENT-C1',
    version: 2,
    savedAt: Date.now(),
    profile: { ...profile, rounds, active: profile.active === null ? null : storageId(profile.active) },
  }
}
export function download(profile: Profile) {
  const blob = new Blob([JSON.stringify(snapshot(profile))], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'ASCENT_C1_Profile_' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

function invalid(): never {
  throw new Error('Copia no válida')
}
export function decode(
  data: ReturnType<typeof snapshot> | { app: string; version: 1; profile: Profile },
): Profile {
  if (
    data.app !== 'ASCENT-C1' ||
    ![1, 2].includes(data.version) ||
    typeof data.profile?.rounds !== 'object' ||
    !data.profile?.rounds ||
    Array.isArray(data.profile.rounds)
  )
    invalid()
  const old = data.version === 1
  function parseId(value: string | number) {
    const id = String(value)
    if (old) {
      if (!/^(0|[1-9]|1[0-7])$/.test(id)) invalid()
      return +id >= 15 ? MIX + Number(id) - 15 : Number(id)
    }
    const index = modes.indexOf(id)
    if (index >= 0) return MIX + index
    if (!/^route-(0|[1-9]\d*)$/.test(id) || Number(id.slice(6)) >= MIX) invalid()
    return Number(id.slice(6))
  }
  const raw = data.profile
  if (raw.exam !== undefined && !validateExam(raw.exam)) invalid()
  const p: Profile = {
    exam: raw.exam,
    rounds: {},
    active: raw.active === null ? null : parseId(raw.active),
    lastStop: raw.lastStop,
    stars: raw.stars,
    flags: raw.flags,
  }
  const allowed = new Map(bank.map((q) => [q.id, q]))
  if (
    p.lastStop !== undefined &&
    (!Number.isInteger(p.lastStop) || p.lastStop < 0 || p.lastStop >= (old ? 15 : MIX))
  )
    invalid()
  for (const list of [p.stars, p.flags])
    if (list !== undefined && (!Array.isArray(list) || list.some((id) => !allowed.has(id)))) invalid()
  for (const [key, r] of Object.entries(raw.rounds)) {
    const n = parseId(key)
    if (!r || [r.review, r.hint].some((v) => v !== undefined && typeof v !== 'boolean')) invalid()
    if (
      !Array.isArray(r.queue) ||
      !r.queue.length ||
      (n !== ENDLESS && new Set(r.queue).size !== r.queue.length) ||
      !Array.isArray(r.results) ||
      !Array.isArray(r.history) ||
      r.results.length > r.queue.length ||
      typeof r.reveal !== 'boolean' ||
      (r.reveal && !r.results.length)
    )
      invalid()
    if (old && r.best !== undefined && n < MIX)
      r.bestSize = n === 0 ? 8 : n === 4 ? 6 : n < 5 ? 4 : n % 5 === 4 ? 8 : 6
    if (r.best !== undefined && (!Number.isInteger(r.best) || r.best < 0 || r.best > bank.length)) invalid()
    if (
      r.bestSize !== undefined &&
      (!Number.isInteger(r.bestSize) ||
        r.bestSize < 1 ||
        r.bestSize > bank.length ||
        (r.best ?? 0) > r.bestSize)
    )
      invalid()
    if (n < MIX && r.bestSize !== undefined && r.bestSize > sizeOf(n)) invalid()
    const pool = new Set(
      (n < MIX
        ? poolFor(n)
        : n >= READ
          ? chapters[n - READ].items
          : n === MIX || n === ENDLESS
            ? practice
            : bank
      ).map((q) => q.id),
    )
    for (const id of r.queue) {
      if (!pool.has(id)) invalid()
      const q = allowed.get(id)!
      const options = q.options ?? q.parts
      // La versión 0.0.5 guardaba un distractor con una errata en esta pregunta.
      if (old && id === 'pass-05-6' && Array.isArray(r.choices?.[id])) {
        r.choices![id] = r.choices![id].map((option) =>
          option === 'having to informed' ? 'to be informed' : option,
        )
      }
      const choices = r.choices?.[id]
      if (
        options &&
        choices !== undefined &&
        (!Array.isArray(choices) ||
          choices.length !== options.length ||
          options.some((o) => !choices.includes(o)))
      )
        invalid()
    }
    for (const a of [...r.results, ...r.history]) {
      if (
        (a.guess !== undefined && typeof a.guess !== 'boolean') ||
        (a.help !== undefined && typeof a.help !== 'boolean') ||
        !allowed.has(a.id) ||
        typeof a.answer !== 'string' ||
        typeof a.ok !== 'boolean' ||
        !Number.isFinite(a.at)
      )
        invalid()
    }
    if (r.results.some((a, i) => a.id !== r.queue[i])) invalid()
    p.rounds[n] = r
  }
  if (!p.rounds[0] || (p.active !== null && !p.rounds[p.active])) invalid()
  return p
}
export const parseBackup = (text: string) => decode(JSON.parse(text))
