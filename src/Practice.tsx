import { Contrast } from './Exercise'

import { useState } from 'react'
import { download, parseBackup, type Profile } from './profile'
import {
  notes,
  MIX,
  READ,
  chapters,
  ERRORS,
  STARS,
  BUILD,
  FREE,
  REVIEW,
  ENDLESS,
  stages,
  shuffle,
  mixedRound,
  peaks,
  topics,
  practice,
  isGoal,
  byId,
  completed,
} from './route'
import { analyse, nextEndless } from './memory'

type Props = {
  test: () => void
  profile: Profile
  previous?: Profile
  study: (n: number) => void
  start: (n: number, ids?: string[]) => void
  restore: (p: Profile) => void
}
export default function Practice({ test, profile, previous, start, restore, study }: Props) {
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState(0)
  const [phase, setPhase] = useState(-1)
  const [type, setType] = useState('all')
  const [limit, setLimit] = useState(10)
  const [filter, setFilter] = useState('')
  const stats = analyse(profile)
  const { attempts, first, history, weak, due, dates, solid, accuracy, priority } = stats
  const filterPool = practice.filter(
    (q) =>
      (phase < 0 || Math.floor((q.group ?? 0) / 5) === phase) &&
      (type === 'all' ||
        (type === 'touch' && (q.options || q.parts)) ||
        (type === 'write' && !q.options && !q.parts) ||
        (type === 'keyword' && q.keyword) ||
        (type === 'root' && q.root) ||
        (type === 'choice' && q.options)),
  )
  function button(n: number, ids: string[], subtitle: string, limit = ids.length) {
    const r = profile.rounds[n]
    const pending = r && (r.reveal || r.results.length < r.queue.length)
    return (
      <button
        className="mode"
        disabled={!pending && !ids.length}
        onClick={() => start(n, pending ? undefined : n >= READ ? ids : shuffle(ids.slice(0, limit)))}
      >
        <b>{stages[n][0]}</b>
        <span>
          {pending ? 'Reanudar · ' + r.results.length : n === ENDLESS ? '∞' : Math.min(limit, ids.length)}
        </span>
        <small>{subtitle}</small>
      </button>
    )
  }
  return (
    <>
      <section>
        <small>CUADERNO DE EXPEDICIÓN</small>
        <h1>Práctica libre</h1>
        <p>
          {first.length} ejercicios vistos · {attempts} respuestas
        </p>
      </section>
      <div className="tabs">
        {['Entrenar', 'Estudio', 'Progreso'].map((name, n) => (
          <button key={name} aria-pressed={tab === n} onClick={() => setTab(n)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          {button(REVIEW, due, 'Repasos previstos para ahora', 15)}
          {button(ENDLESS, [nextEndless(profile, [])], 'Sin límite · termina cuando quieras')}
          {button(MIX, mixedRound(history), 'Diez preguntas, con prioridad para las nuevas')}
          {button(ERRORS, weak, 'Fallos, pistas y aciertos de casualidad', 20)}
          <details>
            <summary>Prueba A · 30 preguntas</summary>
            <p>
              Tres textos y seis transformaciones inéditas. Sin pistas ni límite de tiempo. Puedes salir y
              corregir tus respuestas antes de entregar. Se guarda aparte de la ruta y los repasos.
            </p>
            <button className="primary" onClick={test}>
              {profile.exam?.submitted
                ? 'Ver resultados de A'
                : profile.exam
                  ? 'Reanudar prueba A'
                  : 'Empezar prueba A'}
            </button>
          </details>
          {button(STARS, profile.stars ?? [], 'Las preguntas que has guardado')}
          {button(
            BUILD,
            shuffle(practice.filter((q) => q.parts).map((q) => q.id)),
            'Construye frases tocando los fragmentos',
            10,
          )}
          <details>
            <summary>Cuaderno de ruta · 12 lecturas</summary>
            <p>
              Un mapa olvidado, una imprenta y una expedición en doce capítulos. Lee el texto entero antes
              de completar sus cuatro huecos.
            </p>
            {chapters.map(({ items }, i) => {
              const r = profile.rounds[READ + i]
              const result =
                r && !r.review && r.results.length === 4
                  ? ' · ' + r.results.filter((a) => a.ok).length + '/4'
                  : ''
              return (
                <div key={i}>
                  {button(
                    READ + i,
                    items.map((q) => q.id),
                    'Fase ' + (i + 1) + ' · ' + items[0].type + result,
                  )}
                </div>
              )
            })}
          </details>
          <details>
            <summary>Práctica personalizada</summary>
            <label>
              Fase
              <select value={phase} onChange={(e) => setPhase(+e.target.value)}>
                <option value="-1">Toda la montaña</option>
                {peaks.map((v, i) => (
                  <option key={v} value={i}>
                    {i + 1} · {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Formato
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {Object.entries({
                  all: 'Todos',
                  touch: 'Sin teclado',
                  write: 'Respuesta escrita',
                  root: 'Formación de palabras',
                  keyword: 'Transformaciones',
                  choice: 'Selección múltiple',
                }).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Máximo de preguntas
              <select value={limit} onChange={(e) => setLimit(+e.target.value)}>
                {[5, 10, 15, 20, 30].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {button(
              FREE,
              shuffle(filterPool.map((q) => q.id)),
              filterPool.length + ' disponibles · los filtros se aplican al iniciar una ronda',
              limit,
            )}
          </details>
          <p className="muted">
            Si fallas, pides ayuda o marcas un acierto al azar, vuelve a practicar en 10 minutos. Los
            aciertos sin pista espacian el repaso a 1, 3, 7, 14, 30 y 60 días. Los fallos salen de la lista
            tras dos aciertos sin ayuda separados por el intervalo previsto.
          </p>
        </>
      )}
      {tab === 1 && (
        <>
          <input
            type="search"
            aria-label="Buscar teoría"
            placeholder="Busca un tema o una estructura…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          {peaks.map((name, i) => {
            const ids = stages
              .slice(0, MIX)
              .map((_, n) => n)
              .filter(
                (n) =>
                  Math.floor(n / 5) === i &&
                  !isGoal(n) &&
                  [...stages[n], ...(notes[n] ?? [])]
                    .join(' ')
                    .toLowerCase()
                    .includes(filter.toLowerCase()),
              )
            return (
              !!ids.length && (
                <details key={name} open={filter ? true : undefined}>
                  <summary>
                    {i + 1} · {name}
                  </summary>
                  {ids.map((n) => (
                    <div key={n} className="recap">
                      <strong>{stages[n][0]}</strong>
                      <p>{stages[n][2]}</p>
                      <blockquote lang="en">{stages[n][3]}</blockquote>
                      <Contrast n={n} />
                      <button onClick={() => study(n)}>Abrir lección →</button>
                    </div>
                  ))}
                </details>
              )
            )
          })}
          {[
            ['Favoritos', profile.stars],
            ['Preguntas dudosas', profile.flags],
          ].map(([label, ids]) => (
            <details key={String(label)}>
              <summary>
                {label} · {ids?.length ?? 0}
              </summary>
              {(ids as string[] | undefined)?.map((id) => {
                const q = byId.get(id)!
                return (
                  <div key={id} className="recap">
                    <small>{q.id}</small>
                    <p lang="en">{completed(q, q.answers[0])}</p>
                    {q.why}
                  </div>
                )
              })}
            </details>
          ))}
        </>
      )}
      {tab === 2 && (
        <>
          <div className="metrics">
            {[
              [accuracy === null ? '—' : accuracy + '%', 'Aciertos seguros al primer intento'],
              [dates.size, 'Días de estudio'],
              [solid, 'Tres aciertos espaciados'],
              [weak.length, 'Por reforzar'],
            ].map(([value, label]) => (
              <div key={label}>
                <b>{value}</b>
                {label}
              </div>
            ))}
          </div>
          <p className="muted">
            Se cuenta el primer intento de cada ejercicio. Solo suman los aciertos sin pista ni marca de
            azar. La retención requiere aciertos espaciados. Estas cifras son orientativas.
          </p>
          {priority && (
            <button className="mode" onClick={() => study(priority[0])}>
              <b>Repasa {stages[priority[0]][0]}</b>
              <small>Es el tema con más preguntas por reforzar · {priority[1]}</small>
            </button>
          )}
          {stats.phases.map(({ seen, correct }, i) => (
            <div className="recap" key={i}>
              <strong>
                {i + 1} · {topics[i]}
              </strong>
              <p>{seen ? correct + ' de ' + seen + ' al primer intento' : 'Sin practicar'}</p>
              <div className="track">
                <div style={{ width: seen ? (correct * 100) / seen + '%' : 0 }} />
              </div>
            </div>
          ))}
        </>
      )}
      <details>
        <summary>Copias de seguridad</summary>
        <p>
          Exporta antes de cambiar de dispositivo. Importar sustituye los datos y conserva una copia local
          del perfil anterior.
        </p>
        <button onClick={() => download(profile)}>Exportar progreso</button>
        {previous && <button onClick={() => download(previous)}>Descargar perfil anterior</button>}
        <label>
          Importar copia JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                const next = parseBackup(await file.text())
                const count = Object.values(next.rounds).reduce((sum, r) => sum + r.history.length, 0)
                if (
                  confirm(
                    'Esta copia tiene ' +
                      count +
                      ' respuestas. ¿Sustituir las ' +
                      attempts +
                      ' respuestas actuales?',
                  )
                )
                  restore(next)
              } catch {
                setMessage('Copia incompatible o dañada. Se conserva tu progreso.')
              }
            }}
          />
        </label>
        <p role="status">{message}</p>
      </details>
      <footer>ASCENT C1 · 0.1.0</footer>
    </>
  )
}
