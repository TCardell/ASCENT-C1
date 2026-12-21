import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createStore, get, set } from 'idb-keyval'
import bank from '../content/base-camp.json'
import './style.css'

type Attempt = { id: string; answer: string; ok: boolean; at: number }
type Session = { reveal: boolean; queue: string[]; results: Attempt[]; history: Attempt[] }
const fresh = (queue = bank.map(q => q.id), history: Attempt[] = []): Session =>
  ({ reveal: false, queue, history, results: [] })
const key = 'base-camp-v1'
const root = createRoot(document.getElementById('root')!)

async function boot() {
  const store = createStore('ascent-c1', 'sessions')
  const saved = await get<Session>(key, store)
  root.render(<App initial={saved ?? fresh()} persist={s => set(key, s, store)} />)
}
boot().catch(() => root.render(<main>No se pudo abrir el progreso. Comprueba el almacenamiento del navegador y vuelve a cargar.</main>))

function App({ initial, persist }: { initial: Session; persist: (s: Session) => Promise<void> }) {
  const [session, setSession] = useState(initial)
  const [input, setInput] = useState('')
  const [warning, setWarning] = useState(false)
  const { queue, results, history } = session
  const i = results.length
  const q = bank.find(item => item.id === queue[i])
  const latest = results.at(-1)
  const wrong = results.filter(r => !r.ok).map(r => r.id)
  const feedback = session.reveal && latest
  const current = feedback ? bank.find(item => item.id === feedback.id) : q

  function save(next: Session) {
    setSession(next)
    persist(next).then(() => setWarning(false), () => setWarning(true))
  }

  function answer(value: string) {
    if (!q || feedback || !value.trim()) return
    const ok = q.answers.includes(value.trim().toLowerCase())
    const attempt = { id: q.id, answer: value.trim(), ok, at: Date.now() }
    save({ reveal: true, queue, results: [...results, attempt], history: [...history, attempt] })
    advance()
  }

  function advance() {
    setInput('')
    window.scrollTo(0, 0)
  }

  function restart(ids?: string[]) {
    save(fresh(ids, history))
    advance()
  }

  return <main>
    <header><b>△ ASCENT C1</b><span>BASE CAMP</span></header>
    <section>
      <small>ETAPA 00 · PRÁCTICA MIXTA</small>
      <h1>Primer ascenso</h1>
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
      </div> : current.options ? current.options.map((option, n) =>
        <button key={option} lang="en" onClick={() => answer(option)}>
          <b>{'ABCD'[n]}</b> {option}
        </button>) : <form onSubmit={e => { e.preventDefault(); answer(input) }}>
        <label>{current.root ? 'Transforma la palabra ' + current.root : 'Escribe una palabra'}
          <input lang="en" autoComplete="off" autoCapitalize="none" spellCheck={false}
            value={input} onChange={e => setInput(e.target.value)} />
        </label>
        <button className="primary" disabled={!input.trim()}>Comprobar</button>
      </form>}
    </article> : <article>
      <small>FIN DE LA RONDA</small>
      <h2>{i - wrong.length} de {i} aciertos</h2>
      {wrong.length > 0 && <button className="primary" onClick={() => restart(wrong)}>Repasar fallos ({wrong.length})</button>}
      <button onClick={() => restart()}>Repetir la práctica completa</button>
    </article>}
    <footer>Historial local · {history.length} respuestas</footer>
  </main>
}
