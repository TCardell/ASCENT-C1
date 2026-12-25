import { useState } from 'react'
import { paper, sections, marks, blank, type Draft } from './assessment'
import { correct, completed, sentences } from './route'

export default function Exam({ draft: d, save }: { draft: Draft; save: (next: Draft) => void }) {
  const [review, setReview] = useState(false)
  const at = d.at
  const part = Math.floor(at / 8)
  const q = paper[at]
  const value = d.values[at]
  const count = d.values.filter((v) => v.trim()).length
  const remaining = paper.length - count
  function go(n: number) {
    setReview(false)
    save({ ...d, at: n })
    window.scrollTo(0, 0)
  }
  function fill(v: string) {
    const values = [...d.values]
    values[at] = v
    save({ ...d, values })
  }
  function submit() {
    if (
      confirm(
        remaining
          ? 'Quedan ' + remaining + ' sin responder. ¿Entregar de todos modos?'
          : '¿Entregar y ver las soluciones?',
      )
    ) {
      save({ ...d, submitted: true, scores: [...d.scores, marks(d)] })
      window.scrollTo(0, 0)
    }
  }
  if (d.submitted) {
    const scores = marks(d)
    return (
      <>
        <section>
          <small>PRUEBA A · RESULTADOS</small>
          <h1>{scores.reduce((a, b) => a + b)} de 30 aciertos</h1>
          <p>
            Un punto por respuesta completa. Sin puntos parciales ni equivalencia con la escala oficial.
          </p>
        </section>
        <p>
          Abre cada parte para leer las explicaciones. Las respuestas escritas se comparan con una lista de
          variantes previstas.
        </p>
        {sections.map((s, i) => (
          <details key={s.title}>
            <summary>
              {i + 1} · {s.questions[0].type} · {scores[i]}/{s.questions.length}
            </summary>
            {s.questions.map((item, j) => {
              const n = i * 8 + j,
                answer = d.values[n],
                ok = correct(item, answer)
              return (
                <div key={item.id} className="recap">
                  <strong className={ok ? '' : 'miss'}>
                    {n + 1} · {ok ? 'Correcto' : 'Para revisar'} · {answer.trim() || 'En blanco'}
                  </strong>
                  {item.keyword && (
                    <p lang="en">
                      {sentences(item)[0]} · {item.keyword}
                    </p>
                  )}
                  <p lang="en">{completed(item, ok ? answer.trim() : item.answers[0])}</p>
                  {!ok && <p>Soluciones previstas · {item.answers.join(' / ')}</p>}
                  {item.why}
                </div>
              )
            })}
          </details>
        ))}
        <details>
          <summary>Historial de la prueba A</summary>
          {d.scores.map((row, i) => (
            <p key={i}>
              Intento {i + 1} · {row.join(' + ')} = {row.reduce((a, b) => a + b)}/30
            </p>
          ))}
        </details>
        <button
          onClick={() => {
            if (
              confirm(
                'Se repetirán las mismas preguntas. Se conservarán las puntuaciones, pero se sustituirán tus respuestas. ¿Continuar?',
              )
            ) {
              setReview(false)
              save(blank(d.scores))
              window.scrollTo(0, 0)
            }
          }}
        >
          Repetir prueba A
        </button>
      </>
    )
  }
  return (
    <>
      <section className="quiz">
        <small>PRUEBA A · {count} DE 30 RESPONDIDAS</small>
        <h1>{review ? 'Revisar antes de entregar' : 'Parte ' + (part + 1) + ' · ' + q.type}</h1>
        <div className="track">
          <div style={{ width: (100 * count) / paper.length + '%' }} />
        </div>
      </section>
      {review ? (
        <>
          <p>
            {remaining
              ? 'Quedan ' + remaining + ' preguntas en blanco.'
              : 'Todos los huecos están completos.'}{' '}
            Pulsa un número para editar tu respuesta.
          </p>
          {sections.map((s, i) => (
            <div key={i}>
              <small>{s.questions[0].type}</small>
              <div className="numbers">
                {s.questions.map((item, j) => {
                  const n = i * 8 + j
                  return (
                    <button
                      key={n}
                      onClick={() => go(n)}
                      aria-label={
                        'Pregunta ' + (n + 1) + (d.values[n].trim() ? ' respondida' : ' en blanco')
                      }
                      className={d.values[n].trim() ? 'filled' : ''}
                    >
                      {n + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <button className="primary" onClick={submit}>
            Entregar prueba
          </button>
          <button onClick={() => go(at)}>Volver a la pregunta {at + 1}</button>
        </>
      ) : (
        <article key={at}>
          <small>
            {at + 1} / 30 · {sections[part].title}
          </small>
          {part < 3 ? (
            <>
              <p lang="en" className="focus">
                {q.text}
              </p>
              <details open={at % 8 === 0}>
                <summary>Texto completo · parte {part + 1}</summary>
                <p lang="en" className="passage">
                  {sections[part].questions.map((item, i) => {
                    const n = part * 8 + i
                    return (
                      <span key={n} className={n === at ? 'focus' : ''}>
                        {item.text.replace('___', () =>
                          n === at ? '_____' : d.values[n].trim() || '(' + (n + 1) + ') …',
                        )}{' '}
                      </span>
                    )
                  })}
                </p>
              </details>
            </>
          ) : (
            <>
              <p lang="en">{sentences(q)[0]}</p>
              <strong className="tag">{q.keyword}</strong>
              <h2 lang="en">{sentences(q)[1]}</h2>
            </>
          )}
          {q.options ? (
            <div className="options">
              {d.choices[at].map((o) => (
                <button
                  key={o}
                  lang="en"
                  aria-pressed={value === o}
                  onClick={() => fill(value === o ? '' : o)}
                >
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <label>
              {q.root
                ? 'Transforma ' + q.root
                : q.keyword
                  ? 'Entre 3 y 6 palabras, incluida ' + q.keyword
                  : 'Una palabra'}
              <input
                lang="en"
                maxLength={200}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={value}
                onChange={(e) => fill(e.target.value)}
              />
            </label>
          )}
          <div className="tools">
            <button disabled={!at} onClick={() => go(at - 1)}>
              ← Anterior
            </button>
            <button
              className="primary"
              onClick={() => {
                if (at === paper.length - 1) {
                  setReview(true)
                  window.scrollTo(0, 0)
                } else go(at + 1)
              }}
            >
              {at === paper.length - 1 ? 'Revisar' : value.trim() ? 'Siguiente →' : 'Dejar en blanco →'}
            </button>
          </div>
          <button
            className="subtle"
            onClick={() => {
              setReview(true)
              window.scrollTo(0, 0)
            }}
          >
            Ver las 30 preguntas y entregar
          </button>
        </article>
      )}
    </>
  )
}
