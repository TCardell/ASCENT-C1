import papers from '../content/exam.json'
import { correct, shuffle, type Question } from './route'

export const sections = papers.map(({ title, items }, part) => ({
  title,
  questions: items.map((item, i): Question => ({
    ...item,
    id: 'test-a-' + part + '-' + i,
    concept: title,
    type: ['Multiple-choice cloze', 'Open cloze', 'Word formation', 'Key word transformations'][part],
  })),
}))
export const paper = sections.flatMap((s) => s.questions)
export type Draft = {
  version: 1
  at: number
  values: string[]
  choices: string[][]
  submitted: boolean
  scores: number[][]
}
export function blank(scores: number[][] = []): Draft {
  return {
    version: 1,
    at: 0,
    values: paper.map(() => ''),
    choices: paper.map((q) => shuffle(q.options ?? [])),
    submitted: false,
    scores,
  }
}
export function validateExam(d: Draft) {
  return (
    d &&
    d.version === 1 &&
    Number.isInteger(d.at) &&
    d.at >= 0 &&
    d.at < paper.length &&
    typeof d.submitted === 'boolean' &&
    Array.isArray(d.values) &&
    d.values.length === paper.length &&
    d.values.every((v) => typeof v === 'string' && v.length <= 200) &&
    Array.isArray(d.choices) &&
    d.choices.length === paper.length &&
    d.choices.every(
      (v, i) =>
        Array.isArray(v) &&
        v.length === (paper[i].options?.length ?? 0) &&
        (paper[i].options ?? []).every((option) => v.includes(option)),
    ) &&
    Array.isArray(d.scores) &&
    d.scores.every(
      (row) =>
        Array.isArray(row) &&
        row.length === sections.length &&
        row.every((n, i) => Number.isInteger(n) && n >= 0 && n <= sections[i].questions.length),
    )
  )
}
export function marks(d: Draft) {
  return sections.map((s, i) => s.questions.filter((q, j) => correct(q, d.values[i * 8 + j])).length)
}
