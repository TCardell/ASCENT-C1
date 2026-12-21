import Ascent from './Ascent'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createStore, get, set } from 'idb-keyval'
import { bank, select, shuffle, stages } from './route'
import './style.css'

type Attempt = { id: string; answer: string; ok: boolean; at: number }
type Session = { reveal: boolean; queue: string[]; results: Attempt[]; history: Attempt[] }
type Round = Session & { choices?: Record<string,string[]>; best?: number; review?: boolean }
type Profile = { rounds: Record<number, Round>; active: number | null; lastStop?: number }
function fresh(stage: number, prev?: Round, ids?: string[]): Round {
  const queue = ids ?? select(stage)
  const choices = Object.fromEntries(queue.map(id => [id, shuffle(bank.find(q => q.id === id)?.options ?? [])]))
  return { reveal: false, queue, choices, history: prev?.history ?? [], results: [], best: prev?.best, review: !!ids }
}
const key = 'journey-v1'
const root = createRoot(document.getElementById('root')!)

async function boot() {
  const store = createStore('ascent-c1', 'sessions')
  const legacy = await get<Session>('base-camp-v1', store)
  const saved = await get<Profile>(key, store) ?? {
    rounds: { 0: legacy ?? fresh(0) }, active: null
  }
  root.render(<App initial={saved} persist={s => set(key, s, store)} />)
}
boot().catch(() => root.render(<main>No se pudo abrir el progreso. Comprueba el almacenamiento del navegador y vuelve a cargar.</main>))

function App({ initial, persist }: { initial: Profile; persist: (s: Profile) => Promise<void> }) {
  const [profile, setProfile] = useState(initial)
  const [folded, setFolded] = useState(false)
  const [intro, setIntro] = useState<number | null>(null)
  const stage = profile.active ?? 0
  const session = profile.rounds[stage]
  const [input, setInput] = useState('')
  const [warning, setWarning] = useState(false)
  const { queue, results, history } = session
  const i = results.length
  const q = bank.find(item => item.id === queue[i])
  const latest = results.at(-1)
  const wrong = results.filter(r => !r.ok).map(r => r.id)
  const feedback = session.reveal && latest
  const current = feedback ? bank.find(item => item.id === feedback.id) : q

  function write(next: Profile) {
    setProfile(next)
    persist(next).then(() => setWarning(false), () => setWarning(true))
  }

  function save(next: Round, index = stage) {
    if (!next.review && next.results.length === next.queue.length) {
      next.best = Math.max(next.best ?? 0, next.results.filter(r => r.ok).length)
    }
    write({ active: index, rounds: { ...profile.rounds, [index]: next } })
  }

  function answer(value: string) {
    if (!q || feedback || !value.trim()) return
    const ok = q.answers.some(a => a.toLowerCase() === value.trim().toLowerCase())
    const attempt = { id: q.id, answer: value.trim(), ok, at: Date.now() }
    save({ ...session, reveal: true, queue, results: [...results, attempt], history: [...history, attempt] })
    advance()
  }

  function advance() {
    setInput('')
    window.scrollTo(0, 0)
  }

  function restart(ids?: string[]) {
    save(fresh(stage, session, ids))
    advance()
  }

  const alert = warning && <p role="alert">No se han guardado los últimos cambios. Mantén la página abierta.</p>
  const home = () => {
    setIntro(null)
    write({ ...profile, active: null, lastStop: profile.active ?? intro ?? profile.lastStop })
    advance()
  }
  const header = <header><b>△ ASCENT C1</b>
    {profile.active !== null || intro !== null ? <button className="back" onClick={home}>← Ruta</button> : <span>EXPEDICIÓN 01</span>}
  </header>
  function status(index: number) {
    const round = profile.rounds[index]
    if (!round) return ''
    if (round.best !== undefined && (index !== 4 || round.best >= 5)) return '✓'
    if (round.history.length && index === 0 && round.history.length >= 8 && new Set(round.history.map(a => a.id)).size === 8) return '✓'
    return ''
  }
  if (intro !== null) {
    const round = profile.rounds[intro]
    const resume = round && (round.reveal || round.results.length < round.queue.length)
    const [title, label, tip, example] = stages[intro]
    return <main>{header}{alert}<section><small>{label}</small><h1>{title}</h1></section>
      <article><p>{tip}</p>{example && <blockquote lang="en">{example}</blockquote>}
        <button className="primary" onClick={() => {
          save(resume ? {...round} : fresh(intro, round), intro)
          setIntro(null)
          advance()
        }}>{resume && round.results.length ? 'Reanudar' : 'Empezar'} →</button>
        {round && !resume && <button onClick={() => { save({...round}, intro); setIntro(null) }}>Ver última ronda</button>}
      </article></main>
  }
  if (profile.active === null) {
    const stops = stages.map((_, n) => {
      const round = profile.rounds[n]
      const count = round?.results.length ?? 0
      const pending = count > 0 && (round.reveal || count < round.queue.length)
      return {done: !!status(n), best: round?.best, count, pending,
        size: pending ? round.queue.length : n === 0 ? 8 : n === 4 ? 6 : 4}
    })
    const pending = stops.findIndex(s => s.pending)
    const next = stops.findIndex(s => !s.done)
    const fallback = pending >= 0 ? pending : next >= 0 ? next : stops.length - 1
    const last = profile.lastStop
    const target = last === undefined ? fallback : stops[last]?.done && !stops[last].pending && last < stops.length - 1 ? last + 1 : last
    return <main className="mapPage">{header}{alert}
      <Ascent stops={stops} target={target} folded={folded} toggle={() => setFolded(!folded)}
        open={n => { setIntro(n); advance() }} />
    </main>
  }
  return <main>
    {header}
    <section>
      <small>{session.review ? 'REPASO' : stages[stage][1]}</small>
      <h1>{stages[stage][0]}</h1>
      <div className="track"><div style={{width: 100 * i / queue.length + '%'}} /></div>
      <p>{i} de {queue.length} respuestas</p>
    </section>
    {warning && <p role="alert">No se ha podido guardar. Si cierras la página perderás los últimos cambios.</p>}
    {current ? <article>
      <small lang="en">{current.type}</small>
      <h2 lang="en">{current.text}</h2>
      {feedback ? <div aria-live="polite">
        <strong className={feedback.ok ? '' : 'miss'}>{feedback.ok ? 'Correcto' : 'Para repasar'}</strong>
        <p>Tu respuesta · {feedback.answer}</p>
        {!feedback.ok && <p>Solución · {current.answers.join(' / ')}</p>}
        <p>{current.why}</p>
        <button className="primary" onClick={() => { save({ ...session, reveal: false }); advance() }}>{q ? 'Continuar' : 'Ver resultados'} →</button>
      </div> : current.options ? (session.choices?.[current.id] ?? current.options).map((option, n) =>
        <button key={option} lang="en" onClick={() => answer(option)}>
          <b>{'ABCD'[n]}</b> {option}
        </button>) : <form onSubmit={e => { e.preventDefault(); answer(input) }}>
        <label>{'root' in current && current.root ? 'Transforma la palabra ' + current.root : 'Escribe una palabra'}
          <input lang="en" autoComplete="off" autoCapitalize="none" spellCheck={false}
            value={input} onChange={e => setInput(e.target.value)} />
        </label>
        <button className="primary" disabled={!input.trim()}>Comprobar</button>
      </form>}
    </article> : <article>
      <small>FIN DE LA RONDA</small>
      <h2>{i - wrong.length} de {i} aciertos</h2>
      {stage === 4 && !session.review && <p>{i - wrong.length >= 5 ? '¡Paso superado!' : 'Necesitas 5 aciertos en la misma ronda.'}</p>}
      <button onClick={home}>Volver a la ruta</button>
      {wrong.length > 0 && <button className="primary" onClick={() => restart(wrong)}>Repasar fallos ({wrong.length})</button>}
      <button onClick={() => restart()}>Repetir la práctica completa</button>
    </article>}
    <footer>Historial local · {history.length} respuestas</footer>
  </main>
}
