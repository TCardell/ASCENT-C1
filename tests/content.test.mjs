import test from 'node:test'
import assert from 'node:assert/strict'
import base from '../content/base-camp.json' with { type: 'json' }
import ridge from '../content/ridge.json' with { type: 'json' }
const bank = [...base, ...ridge]

test('Identificadores y enunciados únicos', () => {
  assert.ok(bank.length > 0)
  for (const key of ['id', 'text']) assert.equal(new Set(bank.map(q => q[key])).size, bank.length)
})

for (const q of bank) test(q.id, () => {
  for (const field of ['id','type','concept','why','text']) assert.ok(q[field].trim())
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
    const pool = ridge.filter(q => q.group === group)
    assert.equal(pool.filter(q => q.challenge).length, 3)
    assert.equal(pool.filter(q => !q.challenge).length, 4)
  }
})
