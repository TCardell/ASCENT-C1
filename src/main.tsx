import Exam from './Exam'
import { blank } from './assessment'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createStore, get, set, setMany } from 'idb-keyval'
import Ascent from './Ascent'
import Practice from './Practice'
import { Exercise, Contrast } from './Exercise'
import { decode, snapshot, type Profile, type Round, type Session } from './profile'
import {
  MIX,
  READ,
  chapters,
  ENDLESS,
  mixedRound,
  isGoal,
  threshold,
  correct,
  byId,
  select,
  shuffle,
  stages,
  peaks,
  topics,
  sizeOf,
  completed,
} from './route'
import { nextEndless, analyse } from './memory'
import './style.css'

function choices(id: string) {
  const q = byId.get(id)!
  const pieces = shuffle(q.options ?? q.parts ?? [])
  if (q.parts && pieces.join(' ') === q.answers[0]) pieces.reverse()
  return pieces
}
function fresh(n: number, prev?: Round, ids?: string[], review = false): Round {
  const queue = ids ?? select(n, prev?.history)
  return {
    queue,
    results: [],
    reveal: false,
    history: prev?.history ?? [],
    best: prev?.best,
    bestSize: prev?.bestSize,
    choices: Object.fromEntries(queue.map((id) => [id, choices(id)])),
    review,
  }
}
const key = 'journey-v2'
const root = createRoot(document.getElementById('root')!)
async function boot() {
  const store = createStore('ascent-c1', 'sessions')
  const saved = await get(key, store)
  const previous = saved ? null : await get<Profile>('journey-v1', store)
  const legacy = saved || previous ? null : await get<Session>('base-camp-v1', store)
  const initial = saved
    ? decode(saved)
    : previous
      ? decode({ app: 'ASCENT-C1', version: 1, profile: previous })
      : { rounds: { 0: legacy ?? fresh(0) }, active: null }
  const prior = await get('before-import', store)
  root.render(
    <App
      initial={initial}
      previous={prior ? decode(prior) : undefined}
      persist={(p, old) =>
        old
          ? setMany(
              [
                ['before-import', snapshot(old)],
                [key, snapshot(p)],
              ],
              store,
            )
          : set(key, snapshot(p), store)
      }
    />,
  )
}
boot().catch(() =>
  root.render(
    <main>
      No se pudo abrir la sesión. Los datos se han conservado. Comprueba el almacenamiento del navegador y
      vuelve a cargar.
    </main>,
  ),
)

type Props = { initial: Profile; previous?: Profile; persist: (p: Profile, old?: Profile) => Promise<void> }
function App({ initial, previous, persist }: Props) {
  const [profile, setProfile] = useState(initial)
  const [backup, setBackup] = useState(previous)
  const [testing, setTesting] = useState(false)
  const [tools, setTools] = useState(false)
  const [folded, setFolded] = useState(false)
  const [intro, setIntro] = useState<number | null>(null)
  const [warning, setWarning] = useState(false)
  const stage = profile.active ?? 0
  const session = profile.rounds[stage]
  const { queue, results, history } = session
  const i = results.length
  const q = byId.get(queue[i])
  const feedback = session.reveal ? results.at(-1) : undefined
  const current = feedback ? byId.get(feedback.id) : q
  const wrong = results.filter((a) => !a.ok || a.help).map((a) => a.id)
  const endless = stage === ENDLESS
  const goal = isGoal(stage)
  const earned = i - wrong.length

  function write(next: Profile, old?: Profile) {
    setProfile(next)
    persist(next, old).then(
      () => setWarning(false),
      () => setWarning(true),
    )
  }
  function save(next: Round, index = stage) {
    if (index < MIX && !next.review && next.results.length === next.queue.length) {
      const score = next.results.filter((a) => a.ok && !a.help).length
      if (
        next.best === undefined ||
        score / next.queue.length >= next.best / (next.bestSize ?? sizeOf(index))
      ) {
        next.best = score
        next.bestSize = next.queue.length
      }
    }
    write({ ...profile, active: index, rounds: { ...profile.rounds, [index]: next } })
  }
  function answer(value: string) {
    if (!q || feedback || !value.trim()) return
    const a = {
      id: q.id,
      answer: value.trim(),
      ok: correct(q, value),
      help: !!session.hint,
      at: Date.now(),
    }
    save({ ...session, reveal: true, hint: false, results: [...results, a], history: [...history, a] })
    top()
  }
  function toggleGuess() {
    if (!feedback) return
    const updated = { ...feedback, guess: !feedback.guess }
    save({
      ...session,
      results: [...results.slice(0, -1), updated],
      history: history.map((a, j) =>
        j === history.length - 1 && a.id === updated.id && a.at === updated.at ? updated : a,
      ),
    })
  }
  function top() {
    window.scrollTo(0, 0)
  }
  function next() {
    const round = { ...session, reveal: false }
    if (endless && !q) {
      const id = nextEndless(profile, queue)
      round.queue = [...queue, id]
      round.choices = { ...round.choices, [id]: choices(id) }
    }
    save(round)
    top()
  }
  function home() {
    const n = profile.active ?? intro
    setIntro(null)
    setTools(n !== null && n >= MIX)
    write({ ...profile, active: null, lastStop: n !== null && n < MIX ? n : profile.lastStop })
    top()
  }
  function openIntro(n: number) {
    setTools(false)
    setIntro(n)
    top()
  }
  function passed(n: number) {
    const r = profile.rounds[n]
    return r?.best !== undefined && r.best >= threshold(n, r.bestSize ?? sizeOf(n))
  }
  function toggle(field: 'stars' | 'flags', id: string) {
    const values = profile[field] ?? []
    write({ ...profile, [field]: values.includes(id) ? values.filter((v) => v !== id) : [...values, id] })
  }
  function read(phase: number) {
    const n = READ + phase
    const r = profile.rounds[n]
    setIntro(null)
    save(
      r && (r.reveal || r.results.length < r.queue.length)
        ? { ...r }
        : fresh(
            n,
            r,
            chapters[phase].items.map((q) => q.id),
          ),
      n,
    )
    top()
  }
  const header = (
    <>
      <header>
        <b>△ ASCENT C1</b>
        {profile.active !== null || intro !== null || tools ? (
          <button className="back" onClick={home}>
            {stage >= MIX ? '← Práctica' : '← Ruta'}
          </button>
        ) : (
          <button className="back" onClick={() => setTools(true)}>
            Práctica
          </button>
        )}
      </header>
      {warning && <p role="alert">No se han guardado los cambios. Exporta una copia antes de cerrar.</p>}
    </>
  )
  if (intro !== null) {
    const round = profile.rounds[intro]
    const resume = round && (round.reveal || round.results.length < round.queue.length)
    const [title, label, tip, example] = stages[intro]
    const phase = Math.floor(intro / 5)
    const total = resume ? round.queue.length : sizeOf(intro)
    return (
      <main>
        {header}
        <section>
          <small>
            FASE {phase + 1} · {peaks[phase]}
          </small>
          <h1>{title}</h1>
          <p>
            {total} ejercicios ·{' '}
            {resume && round.review
              ? 'Repaso de fallos'
              : threshold(intro, total) + ' aciertos sin pista para superar'}
          </p>
        </section>
        <article>
          <small>{label}</small>
          <p>{tip}</p>
          {example && <blockquote lang="en">{example}</blockquote>}
          <Contrast n={intro} />
          <button
            className="primary"
            onClick={() => {
              save(resume ? { ...round } : fresh(intro, round), intro)
              setIntro(null)
              top()
            }}
          >
            {resume && round.results.length ? 'Reanudar' : 'Empezar'} →
          </button>
          {isGoal(intro) && (
            <button onClick={() => read(phase)}>Lectura opcional · {chapters[phase].title}</button>
          )}
          {round && !resume && (
            <button
              onClick={() => {
                save({ ...round }, intro)
                setIntro(null)
                top()
              }}
            >
              Ver última ronda
            </button>
          )}
        </article>
      </main>
    )
  }
  if (profile.active === null) {
    if (testing && profile.exam)
      return (
        <main>
          <header>
            <b>△ ASCENT C1</b>
            <button
              className="back"
              onClick={() => {
                setTesting(false)
                top()
              }}
            >
              ← Práctica
            </button>
          </header>
          {warning && <p role="alert">No se han guardado los cambios.</p>}
          <Exam draft={profile.exam} save={(exam) => write({ ...profile, exam })} />
        </main>
      )
    if (tools)
      return (
        <main>
          {header}
          <Practice
            test={() => {
              if (!profile.exam) write({ ...profile, exam: blank() })
              setTesting(true)
              top()
            }}
            profile={profile}
            previous={backup}
            study={openIntro}
            start={(n, ids) => {
              save(ids ? fresh(n, profile.rounds[n], ids) : { ...profile.rounds[n] }, n)
              top()
            }}
            restore={(p) => {
              setBackup(profile)
              write(p, profile)
              setTools(false)
              top()
            }}
          />
        </main>
      )
    const stops = stages.slice(0, MIX).map((_, n) => {
      const r = profile.rounds[n],
        count = r?.results.length ?? 0
      const pending = count > 0 && (r.reveal || count < r.queue.length)
      return {
        done: passed(n),
        best: r?.best,
        count,
        pending,
        size: pending ? r.queue.length : (r?.bestSize ?? sizeOf(n)),
      }
    })
    const last = profile.lastStop ?? 0
    const following = stops.findIndex((s, n) => n >= last && (!s.done || s.pending))
    const target = following >= 0 ? following : stops.findIndex((s) => !s.done || s.pending)
    return (
      <main className="mapPage">
        {header}
        <Ascent
          stops={stops}
          target={target < 0 ? MIX - 1 : target}
          folded={folded}
          toggle={() => setFolded(!folded)}
          open={openIntro}
        />
      </main>
    )
  }
  const phase = Math.floor(stage / 5)
  const passedNow = stage < MIX && !session.review && earned >= threshold(stage, queue.length)
  const concept = current?.group ?? 0
  const theory = concept < MIX && !isGoal(concept) ? stages[concept] : null
  const flagged = current && profile.flags?.includes(current.id)
  const finish = () => {
    save({ ...session, reveal: false, queue: queue.slice(0, i) })
    top()
  }
  return (
    <main>
      {header}
      <section className="quiz">
        <small>
          {session.review
            ? 'REPASO'
            : stage < MIX
              ? 'FASE ' + (phase + 1) + ' · ' + peaks[phase]
              : stages[stage][1]}
        </small>
        <h1>{stages[stage][0]}</h1>
        {!endless && (
          <div className="track">
            <div style={{ width: (100 * i) / queue.length + '%' }} />
          </div>
        )}
        <p>
          {endless ? i + ' respuestas' : i + ' de ' + queue.length + ' respuestas'} · {earned} sin ayuda
        </p>
      </section>
      {current ? (
        <article key={current.id + '-' + (feedback ? i - 1 : i)}>
          <div className="tools">
            <small lang="en">{current.type}</small>
            <button
              aria-label="Favorito"
              aria-pressed={!!profile.stars?.includes(current.id)}
              onClick={() => toggle('stars', current.id)}
            >
              {profile.stars?.includes(current.id) ? '★' : '☆'}
            </button>
          </div>
          {session.hint && !feedback && theory && <aside>{theory[2]}</aside>}
          <Exercise
            question={current}
            options={session.choices?.[current.id]}
            feedback={feedback}
            answer={answer}
            next={next}
            last={!q && !endless}
          />
          {feedback?.ok && !feedback.help && (
            <>
              <button aria-pressed={!!feedback.guess} className="guess" onClick={toggleGuess}>
                {feedback.guess ? '✓ Al repaso · Deshacer' : 'He acertado de casualidad'}
              </button>
              {feedback.guess && (
                <p className="muted">
                  Conservas el punto. Volverás a verla en el repaso y quedará fuera de los aciertos seguros.
                </p>
              )}
            </>
          )}
          {feedback ? (
            <button className="subtle" onClick={() => toggle('flags', current.id)}>
              {flagged ? '✓ Marcada como dudosa' : 'Marcar pregunta dudosa'}
            </button>
          ) : (
            <div className="tools">
              {!goal &&
                current.chapter === undefined &&
                !current.challenge &&
                concept > 0 &&
                theory &&
                !session.hint && <button onClick={() => save({ ...session, hint: true })}>Pista</button>}
              <button onClick={() => answer('No lo sé')}>No lo sé</button>
            </div>
          )}
          {endless && i > 0 && <button onClick={finish}>Terminar sesión</button>}
        </article>
      ) : (
        <article>
          <small>{passedNow ? (goal ? 'RETO SUPERADO' : 'LECCIÓN SUPERADA') : 'FIN DE LA RONDA'}</small>
          <h2>
            {earned} de {i} aciertos sin ayuda
          </h2>
          {results.some((a) => a.guess) && (
            <p>Al repaso por azar · {results.filter((a) => a.guess).length}</p>
          )}
          {stage < MIX && !session.review && !passedNow && (
            <p>
              Objetivo de la ronda · {threshold(stage, i)} aciertos. Puedes repasar o continuar y volver
              después.
            </p>
          )}
          {goal && passedNow && stage < MIX - 1 && (
            <div className="milestone">
              <small>SIGUIENTE FASE · {phase + 2}</small>
              <h2>{peaks[phase + 1]}</h2>
              {topics[phase + 1]}
            </div>
          )}
          {stage === MIX - 1 && passedNow && (
            <p>
              Has llegado a la cima. Llevas {stages.slice(0, MIX).filter((_, n) => passed(n)).length} de{' '}
              {MIX} paradas superadas.
            </p>
          )}
          {stage < MIX - 1 && !session.review && (
            <button
              className={passedNow ? 'primary' : ''}
              onClick={() => {
                write({ ...profile, active: null, lastStop: stage })
                openIntro(stage + 1)
              }}
            >
              Siguiente · {stages[stage + 1][0]}
            </button>
          )}
          {goal && !session.review && (
            <button onClick={() => read(phase)}>Lectura de fase · {chapters[phase].title}</button>
          )}
          {stage >= READ && stage < READ + chapters.length - 1 && (
            <button className="primary" onClick={() => read(stage - READ + 1)}>
              Leer el siguiente capítulo →
            </button>
          )}
          {stage === MIX && (
            <button
              className="primary"
              onClick={() => {
                save(fresh(MIX, session, mixedRound(analyse(profile).history)))
                top()
              }}
            >
              Otra ronda · 10 ejercicios
            </button>
          )}
          {wrong.length > 0 && !endless && (
            <button
              className={passedNow ? '' : 'primary'}
              onClick={() => {
                save(fresh(stage, session, [...new Set(wrong)], true))
                top()
              }}
            >
              Repasar fallos y ayudas ({wrong.length})
            </button>
          )}
          {stage >= READ && (
            <button
              onClick={() => {
                save(
                  fresh(
                    stage,
                    session,
                    chapters[stage - READ].items.map((q) => q.id),
                  ),
                )
                top()
              }}
            >
              Repetir lectura
            </button>
          )}
          {stage < MIX && (
            <button
              onClick={() => {
                save(fresh(stage, session))
                top()
              }}
            >
              Repetir la práctica completa
            </button>
          )}
          <button onClick={home}>{stage >= MIX ? 'Volver a práctica' : 'Volver a la ruta'}</button>
          <details>
            <summary>Revisar las respuestas</summary>
            {results.map((a, n) => {
              const item = byId.get(a.id)!
              return (
                <div key={n} className="recap">
                  <b>
                    {a.ok ? (a.guess ? 'Al azar' : a.help ? 'Con pista' : '✓') : '×'} · {a.answer}
                  </b>
                  <p lang="en">{completed(item, a.ok ? a.answer : item.answers[0])}</p>
                  {item.why}
                </div>
              )
            })}
          </details>
        </article>
      )}
    </main>
  )
}
