import type { Profile, Attempt } from './profile'
import { bank, byId, practice, shuffle, MIX } from './route'

const day = 86400000
type Item = { due: number; streak: number; last: number; ok: boolean; errors: number; tries: number }
export function analyse(profile: Profile, now = Date.now()) {
  const history = Object.values(profile.rounds)
    .flatMap((r) => r.history)
    .sort((a, b) => a.at - b.at)
  const memory = new Map<string, Item>()
  const first: Attempt[] = []
  const dates = new Set<string>()
  const phases = Array.from({ length: MIX / 5 }, () => ({ seen: 0, correct: 0 }))
  for (const a of history) {
    dates.add(new Date(a.at).toDateString())
    const before = memory.get(a.id)
    if (!before) {
      first.push(a)
      const phase = phases[Math.floor((byId.get(a.id)?.group ?? 0) / 5)]
      phase.seen++
      if (a.ok && !a.help && !a.guess) phase.correct++
    }
    const clean = a.ok && !a.help && !a.guess
    // Repetir en el mismo día no eleva el grado de consolidación.
    const streak = !clean ? 0 : !before || !before.streak ? 1 : before.streak + Number(a.at >= before.due)
    const days = [0, 1, 3, 7, 14, 30, 60][Math.min(6, streak)]
    const due = !clean ? a.at + 10 * 60000 : before?.streak === streak ? before.due : a.at + days * day
    memory.set(a.id, {
      due,
      streak,
      last: a.at,
      ok: clean,
      errors: (before?.errors ?? 0) + Number(!a.ok || !!a.guess || !!a.help),
      tries: (before?.tries ?? 0) + 1,
    })
  }
  const ranked = [...memory.entries()].sort((a, b) => a[1].due - b[1].due)
  const due = ranked.filter(([, v]) => v.due <= now).map(([id]) => id)
  const weak = ranked.filter(([, v]) => !v.ok || (v.errors > 0 && v.streak < 2)).map(([id]) => id)
  const solid = ranked.filter(([, v]) => v.streak >= 3).length
  const focus = new Map<number, number>()
  for (const id of weak) {
    const q = byId.get(id)
    if (q?.group && q.chapter === undefined) focus.set(q.group, (focus.get(q.group) ?? 0) + 1)
  }
  const priority = [...focus].sort((a, b) => b[1] - a[1])[0]
  return {
    priority,
    history,
    memory,
    first,
    phases,
    dates,
    due,
    weak,
    solid,
    attempts: history.length,
    accuracy: first.length
      ? Math.round((first.filter((a) => a.ok && !a.help && !a.guess).length * 100) / first.length)
      : null,
  }
}

export function nextEndless(profile: Profile, recent: string[]) {
  const { memory } = analyse(profile)
  const avoid = new Set(recent.slice(-20))
  const pool = shuffle(practice.filter((q) => !avoid.has(q.id)))
  const now = Date.now()
  const unseen = pool.filter((q) => !memory.has(q.id))
  const due = pool.filter((q) => (memory.get(q.id)?.due ?? Infinity) <= now)
  const oldest = pool.sort((a, b) => (memory.get(a.id)?.last ?? 0) - (memory.get(b.id)?.last ?? 0))
  const chosen = recent.length % 3 === 2 ? (due[0] ?? unseen[0]) : (unseen[0] ?? due[0])
  return (chosen ?? oldest[0] ?? bank[0]).id
}
