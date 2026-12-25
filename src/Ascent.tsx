import { memo, useLayoutEffect, useRef, useState } from 'react'
import { stages, peaks, topics, isGoal, MIX } from './route'
import './ascent.css'

type Stop = { done: boolean; best?: number; count: number; size: number; pending: boolean }
type Props = {
  stops: Stop[]
  target: number
  folded: boolean
  toggle: () => void
  open: (n: number) => void
}

const height = MIX * 200 + 80
const y = (n: number) => height - 130 - 200 * n
const trail = Array.from({ length: MIX }, (_, n) => {
  if (!n) return 'M112 ' + y(n)
  const [a, b, x] = n % 2 ? [-5, 333, 242] : [337, 16, 112]
  return 'C' + a + ' ' + (y(n) + 93) + ' ' + b + ' ' + (y(n) + 105) + ' ' + x + ' ' + y(n)
}).join(' ')

const colors = [
  '#24524a',
  '#39675c',
  '#456373',
  '#417c75',
  '#467674',
  '#99614d',
  '#5f576d',
  '#718e75',
  '#7598a8',
  '#586c86',
  '#85b6cb',
  '#5687a3',
]
const accents = [
  '#95e2b2',
  '#aed9b7',
  '#c8dce2',
  '#88e1d8',
  '#9cd1d5',
  '#ffc489',
  '#d4c2ed',
  '#d5ed87',
  '#eae8ff',
  '#b4c9f6',
  '#bce9ff',
  '#ffdb84',
]
function Region({ n }: { n: number }) {
  const tree = n < 6
  const frost = n >= 9
  const tone = accents[n]
  const dark = [
    '#173c3d',
    '#134844',
    '#29434f',
    '#224e4d',
    '#285353',
    '#743d35',
    '#3c3657',
    '#415b52',
    '#506582',
    '#304564',
    '#4a7793',
    '#35536f',
  ][n]
  return (
    <g transform={`translate(0 ${height - (n + 1) * 1000 - 30})`}>
      {Array.from({ length: 6 }, (_, i) => {
        const x = 75 + ((n * 31 + i * 79) % 72)
        return (
          <g key={i} transform={`translate(${i % 2 ? 360 : 0} ${i * 166 + 42}) scale(${i % 2 ? -1 : 1} 1)`}>
            <path d={`M0 -60 L${x * 0.6} 12 ${x} 122 ${x * 0.42} 82 0 202Z`} fill={dark} opacity=".53" />
            <path
              d={`M0 -60 L${x * 0.6} 12 ${x} 122 ${x * 0.45} 27 0 -7Z`}
              fill={tone}
              opacity={frost ? 0.65 : 0.28}
            />
            <path d="M0 10 54 68 20 48 0 123Z" fill={dark} opacity=".48" />
          </g>
        )
      })}
      {tree &&
        Array.from({ length: 56 }, (_, i) => {
          const x = 13 + ((i * 53 + n * 17) % 90)
          const scale = 0.38 + ((i * 23) % 37) / 32
          return (
            <use
              key={i}
              href="#fir"
              fill={i % 4 < 2 ? dark : n === 5 ? '#e69b4c' : '#183d42'}
              transform={`translate(${i % 2 ? 360 - x : x} ${((i * 47) % 940) + 50}) scale(${scale})`}
            />
          )
        })}
      {(n === 2 || n === 6 || n === 9) &&
        Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i % 2 ? 360 : 0} ${i * 52 + 30}) scale(${i % 2 ? -1 : 1} 1)`}
            d="M0 0 20 -13 52 -7 33 8 11 13Z"
            fill={i % 3 ? dark : tone}
            opacity=".65"
          />
        ))}
      {n === 3 && (
        <g>
          <path d="M-20 720 Q80 497 190 535 T380 382" fill="none" stroke="#25576b" strokeWidth="113" />
          <path d="M-20 720 Q80 497 190 535 T380 382" fill="none" stroke="#72d0cf" strokeWidth="94" />
          <path
            d="M-20 700 Q80 490 190 529 T380 362"
            fill="none"
            stroke="#d7f3e5"
            strokeWidth="4"
            strokeDasharray="29 18"
          />
          <g transform="translate(178 533) rotate(37)">
            <path d="M-36 -85V85M36 -85V85" stroke="#493937" strokeWidth="8" />
            {Array.from({ length: 13 }, (_, i) => (
              <rect
                key={i}
                x="-40"
                y={i * 13 - 83}
                width="80"
                height="11"
                rx="2"
                fill={i % 2 ? '#a77144' : '#cd9458'}
              />
            ))}
          </g>
        </g>
      )}
      {(n === 4 || n === 6) && (
        <g transform={n === 4 ? 'translate(22 397)' : 'translate(279 625)'}>
          <path
            d="M0 128 25 0 50 128M8 88H42M13 57H37M9 85 48 125M41 85 2 125"
            fill="none"
            stroke="#213947"
            strokeWidth="5"
          />
          <path d="M25 0v42L68 30 55 18 68 7Z" fill="#ffb365" />
          <path d="M25 9 44 14 25 20" fill="#fff1d2" />
        </g>
      )}
      {n === 5 && (
        <g transform="translate(15 740)">
          <path fill="#432a32" d="M0 0H63V42H0Z" />
          <path fill="#f3bf83" d="M-7 0 14 -25H52L69 0Z" />
          <path d="M7 9h11v13H7ZM39 9h14v13H39Z" fill="#ffe086" />
          <path
            d="M12 -18Q-6 -38 13 -56T11 -91"
            stroke="#fff1da"
            opacity=".4"
            strokeWidth="5"
            fill="none"
          />
        </g>
      )}
      {n === 7 &&
        Array.from({ length: 58 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${i % 2 ? 350 - ((i * 43) % 98) : 10 + ((i * 43) % 98)} ${(i * 73) % 954})`}
          >
            <path d="M0 0Q0 16 6 22" fill="none" stroke="#415d44" strokeWidth="2" />
            <circle r={3 + (i % 3)} fill={['#fdde80', '#fff5dc', '#f3ac89'][i % 3]} />
          </g>
        ))}
      {(n === 1 || n === 4 || n === 8) &&
        [84, 259, 447, 648, 846].map((p, i) => (
          <path
            key={p}
            transform={`translate(0 ${p})`}
            d="M0 0 Q67 -57 140 -9T360 -37V58 Q275 11 192 47T0 66Z"
            fill="#eafff8"
            opacity={n === 8 ? 0.35 + i * 0.035 : 0.14}
          />
        ))}
      {n === 10 &&
        [130, 475, 831].map((p) => (
          <g key={p} transform={`translate(0 ${p})`}>
            <path
              fill="#d9f3ff"
              d="M0 0 97 -48 152 -7 201 -22 291 15 360 -54V50L307 19 214 36 118 16 0 76Z"
            />
            <path fill="#5593b6" d="M0 59 82 18 62 25 148 2 99 24 118 20 0 91Z" />
          </g>
        ))}
      {frost &&
        Array.from({ length: 85 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 97) % 360}
            cy={(i * 139) % 999}
            r={1 + (i % 3) * 0.45}
            fill="white"
            opacity=".58"
          />
        ))}
    </g>
  )
}

const Landscape = memo(function Landscape() {
  return (
    <svg className="terrain" aria-hidden="true" viewBox={`0 0 360 ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#518ea8" />
          <stop offset=".14" stopColor="#ffca91" />
          <stop offset=".4" stopColor="#a4cdd0" />
          <stop offset="1" stopColor="#387879" />
        </linearGradient>
        <linearGradient id="rock" x2="0" y2="1">
          {colors
            .slice()
            .reverse()
            .map((c, i) => (
              <stop key={c} offset={(i + 0.5) / colors.length} stopColor={c} />
            ))}
        </linearGradient>
        <path
          id="fir"
          d="M0 0 -7 21 -4 20 -11 34 -6 32 -15 49 -9 46 -18 63 -2 59 -2 68 2 68 2 59 18 63 9 46 15 49 6 32 11 34 4 20 7 21Z"
        />
      </defs>
      <rect width="360" height={height} fill="url(#rock)" />
      <path fill="url(#sky)" d="M0 0H360V1080H0Z" />
      <circle cx="276" cy="99" r="52" fill="#ffdfab" opacity=".33" />
      <circle cx="276" cy="99" r="35" fill="#fff1ba" />
      <path
        fill="#fff4dd"
        opacity=".7"
        d="M0 65H129L80 60 64 54 29 60 0 59ZM360 87H241L289 83 318 76 360 81Z"
      />
      <path fill="#938999" d="M0 95 59 140 118 106 237 171 329 114 360 133V316H0Z" />
      <path fill="#f3f5e9" d="M0 190 58 122 85 143 163 39 186 70 197 68 251 147 276 140 360 227V325H0Z" />
      <path
        fill="#8bb2c3"
        d="M163 39 186 70 197 68 251 147 276 140 360 227V310H0L58 122 65 173 116 135 89 199 160 85 146 99Z"
      />
      <path
        fill="#4a748b"
        d="M163 39 176 98 195 123 192 99 239 174 260 182 298 234 208 191 172 129 151 152 165 91Z"
      />
      <path fill="#6092ab" d="M0 273 68 204 98 222 184 138 226 202 262 187 360 253V950L226 1012 0 915Z" />
      <path
        fill="#f5faf2"
        opacity=".9"
        d="M0 273 68 204 98 222 184 138 226 202 262 187 360 253 285 225 299 248 219 218 188 177 157 223 160 192 95 259 65 226Z"
      />
      <path
        fill="#28516a"
        opacity=".54"
        d="M0 361 68 238 41 328 64 303 0 447ZM360 242 288 277 317 266 244 391 331 311 308 374 360 336ZM0 505 113 368 57 487 76 470 0 613Z"
      />
      <path
        fill="#a5cbce"
        opacity=".55"
        d="M0 458 97 338 51 422 81 396 0 505ZM360 348 305 401 332 391 266 484 360 406Z"
      />
      <path fill="#32636c" d="M360 426 305 485 314 489 235 568 360 537ZM0 554 57 516 0 627Z" />
      <g>
        <path
          fill="#d0ecfa"
          opacity=".8"
          d="M0 942 60 890 109 902 190 868 294 879 360 859V929L222 955 147 939 45 975 0 967Z"
        />
        <path
          fill="#85baca"
          d="M0 942 60 890 98 898 58 904 52 928 41 914Z M360 860 314 904 292 910 256 932 296 896Z"
        />
        <path
          fill="#e1eff5"
          opacity=".7"
          d="M0 413 112 306 61 385 70 401 13 479 0 500ZM360 479 299 530 311 530 244 635 322 565 360 545Z"
        />
        {Array.from({ length: 100 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 97) % 360}
            cy={(i * 139) % 1050}
            r={1 + (i % 3) * 0.45}
            fill="white"
            opacity=".65"
          />
        ))}
      </g>

      <path
        fill="#d0e7e8"
        d="M0 655 92 535 65 598 90 601 13 760 0 789ZM360 620 309 674 321 687 248 805 318 766 360 706Z"
      />
      <path fill="#2f5469" d="M0 685 83 603 36 764 0 804ZM360 683 278 820 302 826 360 790Z" />
      {peaks.map((_, n) => (n > 0 && n < peaks.length - 1 ? <Region n={n} key={n} /> : null))}
      <g transform={`translate(0 ${height - 1080})`}>
        <path fill="#31615a" d="M0 77 103 166 251 134 360 61V730H0Z" />
        <path fill="#437768" d="M0 294 152 363 360 238V745H0Z" />
        {Array.from({ length: 38 }, (_, i) => (
          <use
            key={i}
            href="#fir"
            fill={i % 3 ? '#1f5350' : '#38645a'}
            transform={`translate(${i % 2 ? 360 - ((i * 19) % 86) : (i * 19) % 83} ${60 + ((i * 37) % 462)}) scale(${0.55 + (i % 6) / 9})`}
          />
        ))}

        <path fill="#568e80" d="M0 585 95 665 203 626 283 546 360 506V960H0Z" />
        <path fill="#2c6963" d="M0 620 104 717 360 569V868H0Z" />
        <path fill="#184c50" d="M0 690 177 806 360 676V964H0Z" />
        <path fill="#4a9ca0" d="M0 834H360V1014H0Z" />
        <path
          stroke="#bce6ce"
          opacity=".6"
          strokeWidth="2"
          d="M0 849H96M43 869H160M265 851H359M192 876H307M80 891H197M0 911H119"
        />
        <path fill="#326154" d="M0 865 90 910 256 899 360 846V1080H0Z" />
        <path fill="#153f40" d="M0 949 169 976 360 908V1080H0Z" />
        {[0, 1, 2, 3].map((layer) => (
          <g key={layer} fill={['#397569', '#245956', '#103e41', '#092e34'][layer]}>
            {Array.from({ length: 34 }, (_, i) => {
              const x = i % 2 ? 360 - ((i * 27) % 115) : (i * 27) % 115
              const edge = Math.min(x, 360 - x)
              const scale = (layer + 1) * (0.22 + ((i * 17) % 11) / 26)
              return (
                <use
                  key={i}
                  href="#fir"
                  transform={`translate(${x} ${[570, 704, 791, 964][layer] + edge * 0.52 - scale * 60 + ((i * 11) % 47)}) scale(${scale})`}
                />
              )
            })}
          </g>
        ))}
        <path fill="#082c32" d="M0 964 60 978 124 1022 258 990 360 959V1080H0Z" />
        <path fill="#ed9344" d="M218 1036 244 991 288 997 316 1033 269 1042Z" />
        <path fill="#ffcd69" d="M218 1036 244 991 269 1042Z" />
        <path fill="#763f35" d="M232 1037 244 1007 258 1040Z" />
        <path stroke="#fddca0" d="M205 1043 244 991 282 1049M288 997 328 1039" fill="none" />
        <path fill="#ffcb78" d="m187 1038-6-10 5 2 1-13 8 13-2 8Z" />
      </g>
      <path d={trail} fill="none" stroke="#173b46" strokeWidth="13" opacity=".45" />
      <path
        d={trail}
        fill="none"
        stroke="#fff1ca"
        strokeWidth="4"
        strokeDasharray="4 10"
        strokeLinecap="round"
      />
    </svg>
  )
})

export default function Ascent({ stops, target, folded, toggle, open }: Props) {
  const panel = useRef<HTMLElement>(null)
  const [zone, setZone] = useState(Math.floor(target / 5))
  const [expanded, setExpanded] = useState(Math.floor(target / 5))
  const done = stops.filter((s) => s.done).length
  function locate() {
    const view = panel.current
    if (!view) return
    if (!folded && target === 0) {
      view.scrollTop = view.scrollHeight
      return
    }
    const anchor = view.querySelector<HTMLElement>('[aria-current="step"]')
    if (anchor)
      view.scrollTop +=
        anchor.getBoundingClientRect().top - view.getBoundingClientRect().top - view.clientHeight * 0.55
  }
  function updateZone() {
    const view = panel.current
    if (!view || folded) return
    const center = (height * (view.scrollTop + view.clientHeight * 0.5)) / view.scrollHeight
    setZone(Math.max(0, Math.min(peaks.length - 1, Math.floor((y(0) + 100 - center) / 1000))))
  }
  useLayoutEffect(() => {
    locate()
    updateZone()
  }, [target, folded])
  function node(n: number) {
    const s = stops[n]
    const sub = s.pending
      ? 'Reanudar · ' + s.count + '/' + s.size
      : s.best !== undefined
        ? (s.done ? 'Récord' : 'Reforzar') + ' · ' + s.best + '/' + s.size
        : (isGoal(n) ? 'Reto · ' : '') + s.size + ' ejercicios'
    return (
      <button
        key={n}
        className={'node ' + (s.done ? 'done ' : '') + (isGoal(n) ? 'goal' : '')}
        aria-current={n === target ? 'step' : undefined}
        style={{ top: (y(n) * 100) / height + '%' }}
        onClick={() => open(n)}
      >
        <i>{s.done ? '✓' : n === MIX - 1 ? '⚑' : isGoal(n) ? '◆' : String(n).padStart(2, '0')}</i>
        <span>
          {stages[n][0]}
          <small>{sub}</small>
        </span>
      </button>
    )
  }
  const inPhase = (p: number) => stops.slice(p * 5, p * 5 + 5).filter((s) => s.done).length
  return (
    <div className="expedition">
      <div className="summit">
        <small style={{ color: accents[zone] }}>
          {folded
            ? 'EXPEDICIÓN COMPLETA'
            : 'FASE ' + String(zone + 1).padStart(2, '0') + ' / ' + peaks.length}
        </small>
        <h1>{folded ? 'Todas las fases' : peaks[zone]}</h1>
        <button
          onClick={() => {
            setExpanded(zone)
            toggle()
          }}
          aria-expanded={!folded}
          aria-controls="trail"
        >
          {folded ? 'Ver mapa' : 'Índice'}
        </button>
        <div className="track">
          <div style={{ width: (done * 100) / stops.length + '%' }} />
        </div>
        <p>
          {done}/{stops.length} superadas <span>{folded ? 'Elige una fase' : topics[zone]}</span>
        </p>
      </div>
      <nav
        id="trail"
        ref={panel}
        onScroll={updateZone}
        aria-label="Ruta de aprendizaje"
        className={folded ? 'compact' : 'viewport'}
        key={String(folded)}
      >
        {folded ? (
          peaks.map((name, p) => (
            <div key={name}>
              <button
                className="phaseTab"
                aria-expanded={expanded === p}
                onClick={() => setExpanded(expanded === p ? -1 : p)}
              >
                <b style={{ color: accents[p] }}>{String(p + 1).padStart(2, '0')}</b>
                <span>
                  {name}
                  <small>{topics[p]}</small>
                </span>
                <em>
                  {inPhase(p)}/5 {expanded === p ? '−' : '+'}
                </em>
              </button>
              {expanded === p && Array.from({ length: 5 }, (_, i) => node(p * 5 + i))}
            </div>
          ))
        ) : (
          <div className="trail" style={{ height: `calc(${MIX + 0.4} * clamp(168px,24svh,214px))` }}>
            <Landscape />
            {peaks.map(
              (name, p) =>
                p > 0 && (
                  <div
                    key={name}
                    className="boundary"
                    style={{ top: ((y(p * 5) + 100) * 100) / height + '%', color: accents[p] }}
                  >
                    <span>
                      ↑ {String(p + 1).padStart(2, '0')} · {name}
                    </span>
                  </div>
                ),
            )}
            {stops.map((_, n) => node(n))}
          </div>
        )}
      </nav>
      <button
        className="locate"
        onClick={() => {
          if (folded) toggle()
          else locate()
        }}
      >
        ◎ Mi parada · {stages[target][0]}
      </button>
    </div>
  )
}
