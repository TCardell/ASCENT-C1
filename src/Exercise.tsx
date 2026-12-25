import { useState } from 'react'
import { notes, chapters, completed, sentences, type Question } from './route'
import type { Attempt } from './profile'

type Props = {
  question: Question
  options?: string[]
  feedback?: Attempt
  answer: (v: string) => void
  next: () => void
  last: boolean
}
function Blocks({ options, answer }: { options: string[]; answer: (value: string) => void }) {
  const [picked, setPicked] = useState<string[]>([])
  return (
    <>
      <p>Ordena los fragmentos. Toca una pieza colocada para devolverla.</p>
      <div className="assembly" lang="en" aria-live="polite">
        {picked.map((word) => (
          <button key={word} onClick={() => setPicked(picked.filter((w) => w !== word))}>
            {word}
          </button>
        ))}
      </div>
      <div className="pieces" lang="en">
        {options.map((word) => (
          <button key={word} disabled={picked.includes(word)} onClick={() => setPicked([...picked, word])}>
            {word}
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={picked.length !== options.length}
        onClick={() => answer(picked.join(' '))}
      >
        Comprobar
      </button>
    </>
  )
}

export function Exercise({ question: q, options, feedback, answer, next, last }: Props) {
  const [value, setValue] = useState('')
  const [source, target] = sentences(q)
  const count = value.trim()
    ? value
        .trim()
        .replace(/(n't|'d|'ve|'ll|'m|'re|’d|’ve|’ll|’m|’re|n’t)\b/gi, ' XX')
        .trim()
        .split(/\s+/).length
    : 0
  return (
    <>
      {target && (
        <p className="source" lang="en">
          {source}
        </p>
      )}
      {q.keyword && <strong className="tag">{q.keyword}</strong>}
      {q.chapter !== undefined && !feedback && (
        <p lang="en" className="passage">
          {chapters[q.chapter].items.map((item, i) => (
            <span className={q.id === item.id ? 'focus' : ''} key={item.id}>
              {item.text.replace(
                '___',
                item.id === q.id
                  ? '_____'
                  : i < chapters[q.chapter!].items.findIndex((v) => v.id === q.id)
                    ? item.answers[0]
                    : '(' + (i + 1) + ') …',
              )}{' '}
            </span>
          ))}
        </p>
      )}
      {q.chapter === undefined && !q.parts && !feedback && <h2 lang="en">{target ?? source}</h2>}
      {feedback ? (
        <div className={'correction ' + (feedback.ok ? 'right' : 'retry')} aria-live="polite">
          <strong className={feedback.ok ? '' : 'miss'}>
            {feedback.ok ? (feedback.help ? 'Correcto con ayuda' : 'Correcto') : 'Para repasar'}
          </strong>
          <h2 lang="en">{completed(q, feedback.ok ? feedback.answer : q.answers[0])}</h2>
          {!feedback.ok && <p>Tu respuesta · {feedback.answer}</p>}
          {!q.parts && (
            <p>
              {q.answers.length > 1 ? 'Soluciones previstas' : 'Solución'} ·{' '}
              <b lang="en">{q.answers.join(' / ')}</b>
            </p>
          )}
          <p>{q.why}</p>
          {!feedback.ok && q.keyword && (
            <p className="muted">
              La corrección usa variantes previstas. Si tu frase también encaja, puedes marcarla como dudosa
              para revisarla en Estudio.
            </p>
          )}
          <button className="primary" onClick={next}>
            {last ? 'Ver resultados' : 'Continuar'} →
          </button>
        </div>
      ) : q.parts ? (
        <Blocks options={options ?? q.parts} answer={answer} />
      ) : q.options ? (
        (options ?? q.options).map((option, n) => (
          <button key={option} lang="en" onClick={() => answer(option)}>
            <b>{'ABCD'[n]}</b> {option}
          </button>
        ))
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            answer(value)
          }}
        >
          <label>
            {q.keyword
              ? 'Usa ' + q.keyword + ' sin cambiarla · 3–6 palabras'
              : q.root
                ? 'Transforma la palabra ' + q.root
                : 'Escribe una palabra'}
            <input
              lang="en"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          {q.keyword && <p className="muted">{count} palabras · Las contracciones cuentan por separado.</p>}
          <button className="primary" disabled={!value.trim()}>
            Comprobar
          </button>
        </form>
      )}
    </>
  )
}

export function Contrast({ n }: { n: number }) {
  if (!notes[n]) return null
  const [a, b, why] = notes[n]
  return (
    <details className="contrast">
      <summary>Compara las dos frases</summary>
      <p lang="en">{a}</p>
      <p lang="en">{b}</p>
      <div>{why}</div>
    </details>
  )
}
