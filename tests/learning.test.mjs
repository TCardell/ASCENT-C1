import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
})
const {
  bank,
  byId,
  practice,
  chapters,
  notes,
  stages,
  MIX,
  ENDLESS,
  READ,
  threshold,
  sizeOf,
  poolFor,
  select,
  isGoal,
  mixedRound,
  correct,
  completed,
} = await server.ssrLoadModule('/src/route.ts')
const { analyse, nextEndless } = await server.ssrLoadModule('/src/memory.ts')
const { decode, snapshot, parseBackup } = await server.ssrLoadModule('/src/profile.ts')
const { paper, blank, marks, validateExam } = await server.ssrLoadModule('/src/assessment.ts')
await server.close()
const round = (queue) => ({ results: [], history: [], queue, reveal: false })
const base = () => ({ rounds: { 0: round(select(0)) }, active: null })
test('Toda la ruta tiene material, teoría y metas alcanzables', () => {
  assert.equal(MIX, 60)
  assert.equal(stages.length, READ + 12)
  assert.equal(bank.length, 448)
  assert.equal(byId.size, bank.length)
  assert.equal(practice.length, 259)
  assert.equal(bank.filter((q) => q.challenge).length, 141)
  for (let n = 0; n < MIX; n++) {
    const ids = select(n)
    assert.ok(stages[n][0] && stages[n][2] && ids.length >= 5)
    assert.equal(ids.length, sizeOf(n))
    assert.equal(new Set(ids).size, ids.length)
    assert.ok(threshold(n) > 0 && threshold(n) <= ids.length)
    if (n && !isGoal(n)) {
      assert.equal(notes[n].length, 3)
      assert.equal(poolFor(n).filter((q) => q.parts).length, 1)
    }
  }
})
test('Los retos cubren todos los temas y agotan el banco en dos rondas', () => {
  for (let n = 4; n < MIX; n += 5) {
    const a = select(n),
      b = select(
        n,
        a.map((id) => ({ id })),
      )
    for (const ids of [a, b]) {
      for (let i = n === 4 ? 1 : n - 4; i < n; i++)
        assert.equal(ids.filter((id) => byId.get(id).group === i).length, 2)
      assert.ok(ids.every((id) => byId.get(id).challenge))
    }
    assert.equal(new Set([...a, ...b]).size, poolFor(n).length)
    assert.equal(threshold(n), n === 4 ? 5 : 7)
  }
})
test('Mixed y Endless reservan los retos y las lecturas', () => {
  const a = mixedRound([]),
    b = mixedRound(a.map((id) => ({ id })))
  assert.equal(new Set([...a, ...b]).size, 20)
  const id = nextEndless(base(), [...a, ...b])
  assert.ok(![...a, ...b].includes(id))
  for (const key of [...a, ...b, id]) assert.ok(practice.includes(byId.get(key)))
})
test('Todos los capítulos y formatos tienen soluciones utilizables', () => {
  for (const c of chapters) assert.equal(c.items.length, 4)
  for (const q of bank) {
    assert.ok(q.why.trim() && q.answers.length && q.text.split('___').length === 2)
    if (q.options) assert.equal(new Set(q.options).size, 4)
    for (const a of q.answers) {
      assert.ok(correct(q, ' ' + a.toUpperCase().replaceAll("'", '’') + ' '), q.id)
      assert.ok(!completed(q, a).includes('___'))
      if (q.options) assert.ok(q.options.includes(a))
      if (!q.parts && !q.options && !q.keyword) assert.equal(a.split(' ').length, 1)
    }
  }
  assert.ok(correct(byId.get('pass-06-6'), 'would   rather you didn’t'))
  assert.ok(!correct(byId.get('pass-06-6'), 'would rather you do not'))
})
test('Migración del menú antiguo y de la corrección activa', () => {
  for (const n of [15, 16, 17]) {
    const p = base()
    p.rounds[1] = { ...round(select(1).filter((id) => !byId.get(id).parts)), best: 3 }
    const a = { id: 'bc-01', answer: 'cast', ok: true, at: 1 }
    p.rounds[n] = { queue: [a.id], results: [a], history: [a], reveal: true }
    p.stars = [a.id]
    p.active = n
    const migrated = decode({ app: 'ASCENT-C1', version: 1, profile: p })
    assert.equal(migrated.active, MIX + n - 15)
    assert.equal(migrated.rounds[1].bestSize, 4)
    assert.equal(migrated.rounds[migrated.active].results[0].answer, 'cast')
    assert.equal(migrated.rounds[15], undefined)
    const saved = snapshot(migrated)
    assert.equal(
      JSON.stringify(snapshot(parseBackup(JSON.stringify(saved))).profile),
      JSON.stringify(saved.profile),
    )
  }
})
test('Copia de lectura y sesión larga con repeticiones', () => {
  const p = base()
  p.rounds[READ] = round(chapters[0].items.map((q) => q.id))
  p.rounds[ENDLESS] = round([...practice.map((q) => q.id), 'bc-01'])
  p.active = ENDLESS
  const data = snapshot(p)
  assert.equal(data.profile.active, 'endless')
  assert.equal(decode(data).rounds[READ].queue.length, 4)
  for (const value of [null, {}, [], { ...data, version: 99 }]) assert.throws(() => decode(value))
  for (const change of [
    { queue: ['bad'] },
    { queue: ['bc-01', 'bc-01'] },
    { reveal: true },
    { results: [{ id: 'bc-02', at: 10, answer: '', ok: true }] },
  ]) {
    const bad = structuredClone(data)
    Object.assign(bad.profile.rounds['route-0'], change)
    assert.throws(() => decode(bad))
  }
})
test('Una corrección inmediata no demuestra retención ni altera la precisión inicial', () => {
  const p = base(),
    d = 86400000
  const push = (at, ok, help = false) =>
    p.rounds[0].history.push({ id: 'bc-01', at, ok, help, answer: 'cast' })
  push(0, false)
  assert.equal(analyse(p, 599999).due.length, 0)
  assert.equal(analyse(p, 600000).due.length, 1)
  push(1, true, true)
  push(10, true)
  push(20, true)
  assert.equal(analyse(p, d).weak.length, 1)
  assert.equal(analyse(p, d).memory.get('bc-01').due, d + 10)
  push(d + 10, true)
  assert.equal(analyse(p, d + 10).weak.length, 0)
  assert.equal(analyse(p, d + 10).memory.get('bc-01').due, 4 * d + 10)
  push(4 * d + 10, true)
  assert.equal(analyse(p).solid, 1)
  assert.equal(analyse(p).accuracy, 0)
})
test('La corrección del distractor antiguo respeta la posición de las opciones', () => {
  const p = base()
  const id = 'pass-05-6'
  p.rounds[5] = {
    ...round([id]),
    choices: { [id]: ['inform', 'having to informed', 'to informing', 'to inform'] },
  }
  const next = decode({ app: 'ASCENT-C1', version: 1, profile: p })
  assert.deepEqual(next.rounds[5].choices[id], ['inform', 'to be informed', 'to informing', 'to inform'])
})
test('Un acierto al azar se conserva y vuelve al repaso con su tema', () => {
  const p = base()
  const id = select(5)[0]
  const a = { id, answer: byId.get(id).answers[0], at: 0, ok: true, guess: true }
  p.rounds[5] = { ...round([id]), results: [a], history: [a] }
  const restored = decode(snapshot(p))
  const stats = analyse(restored, 600000)
  assert.ok(restored.rounds[5].results[0].ok)
  assert.deepEqual(stats.due, [id])
  assert.equal(stats.accuracy, 0)
  assert.deepEqual(stats.priority, [5, 1])
})
test('La prueba A es independiente y conserva los borradores sin mostrar correcciones', () => {
  const draft = blank()
  assert.equal(paper.length, 30)
  assert.ok(validateExam(draft))
  assert.deepEqual(marks(draft), [0, 0, 0, 0])
  for (const [i, q] of paper.entries()) {
    assert.ok(!bank.some((item) => item.text === q.text), q.id)
    assert.equal(q.text.split('___').length, 2)
    assert.ok(q.why.trim())
    draft.values[i] = q.answers[0]
    if (q.options) assert.ok(draft.choices[i].includes(q.answers[0]) && new Set(q.options).size === 4)
    if (q.keyword)
      for (const a of q.answers) {
        const words = a.toUpperCase().replace(/N'T/g, ' NOT').split(' ')
        assert.ok(words.length >= 3 && words.length <= 6 && words.includes(q.keyword), a)
      }
  }
  assert.deepEqual(marks(draft), [8, 8, 8, 6])
  const p = { ...base(), exam: draft }
  assert.deepEqual(decode(snapshot(p)).exam, draft)
  assert.equal(analyse(p).attempts, 0)
  draft.at = 30
  assert.throws(() => decode(snapshot(p)))
})
