import test from 'node:test'
import assert from 'node:assert/strict'
import base from '../content/base-camp.json' with { type: 'json' }
import ridge from '../content/ridge.json' with { type: 'json' }
import pass from '../content/pass.json' with { type: 'json' }
import climb1 from '../content/climb1.json' with { type: 'json' }
import climb2 from '../content/climb2.json' with { type: 'json' }
import climb3 from '../content/climb3.json' with { type: 'json' }
import builders from '../content/builders.json' with { type: 'json' }
const bank = [...base, ...ridge, ...pass, ...climb1, ...climb2, ...climb3, ...builders]

test('Identificadores y enunciados únicos', () => {
  assert.ok(bank.length > 0)
  for (const key of ['id', 'text'])
    assert.equal(
      new Set(bank.map((q) => (key === 'text' && q.parts ? q.answers[0] : q[key]))).size,
      bank.length,
    )
})

for (const q of bank)
  test(q.id, () => {
    for (const field of ['id', 'type', 'concept', 'why', 'text']) assert.ok(q[field].trim())
    assert.equal(q.text.split('___').length, 2)
    assert.ok(q.answers.length)
    for (const answer of q.answers) {
      assert.ok(answer.trim())
      assert.equal(answer, answer.trim())
      if (q.options) assert.ok(q.options.includes(answer))
    }
    if (q.options) assert.equal(new Set(q.options).size, 4)
  })

test('Cada tema tiene cuatro ejercicios y tres preguntas de reto independientes', () => {
  for (const group of [1, 2, 3]) {
    const pool = ridge.filter((q) => q.group === group)
    assert.equal(pool.filter((q) => q.challenge).length, 3)
    assert.equal(pool.filter((q) => !q.challenge).length, 4)
  }
})

test('Las transformaciones conservan la palabra clave y el límite de palabras', () => {
  for (const q of bank.filter((q) => q.keyword)) {
    assert.equal(q.text.split(' / ').length, 2)
    for (const a of q.answers) {
      const tokens = a
        .toUpperCase()
        .replace(/N'T/g, ' NOT')
        .replace(/'(D|VE|M|LL)\b/g, ' AUX')
        .trim()
        .split(' ')
      assert.ok(tokens.includes(q.keyword) && tokens.length >= 3 && tokens.length <= 6, q.id)
    }
  }
})
test('El reto dispone de tres alternativas por cada lección nueva', () => {
  for (const n of [5, 6, 7, 8, 10, 11, 12, 13]) {
    const rows = pass.filter((q) => q.group === n)
    assert.equal(rows.filter((q) => q.challenge).length, 3)
    assert.equal(rows.filter((q) => !q.challenge).length, 6)
  }
})
test('Cada frase ordenable se puede reconstruir sin piezas repetidas', () => {
  for (const q of builders) {
    assert.equal(new Set(q.parts).size, q.parts.length, q.id)
    assert.equal(q.parts.join(' '), q.answers[0], q.id)
  }
})
