import {memo, useLayoutEffect, useRef, useState} from 'react'
import {stages,peaks,isGoal,MIX} from './route'
import './ascent.css'

type Stop = {done:boolean; best?:number; count:number; size:number; pending:boolean}
type Props = { stops:Stop[]; target:number; folded:boolean; toggle:()=>void; open:(n:number)=>void }

const height = 3080
const y = (n:number) => height - 130 - 200*n
const trail = Array.from({length:MIX}, (_,n) => {
  if(!n) return 'M112 '+y(n)
  const [a,b,x] = n%2 ? [-5,333,242] : [337,16,112]
  return 'C'+a+' '+(y(n)+93)+' '+b+' '+(y(n)+105)+' '+x+' '+y(n)
}).join(' ')

const Landscape = memo(function Landscape() {
  return <svg className="terrain" aria-hidden="true" viewBox="0 0 360 3080" preserveAspectRatio="none">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#518ea8"/><stop offset=".14" stopColor="#ffca91"/>
        <stop offset=".4" stopColor="#a4cdd0"/><stop offset="1" stopColor="#387879"/>
      </linearGradient>
      <linearGradient id="rock" x2="0" y2="1">
        <stop stopColor="#c3dede"/><stop offset=".24" stopColor="#6794aa"/><stop offset=".36" stopColor="#618883"/><stop offset=".53" stopColor="#356358"/>
        <stop offset=".74" stopColor="#508374"/><stop offset="1" stopColor="#1c5051"/>
      </linearGradient>
      <path id="fir" d="M0 0 -7 21 -4 20 -11 34 -6 32 -15 49 -9 46 -18 63 -2 59 -2 68 2 68 2 59 18 63 9 46 15 49 6 32 11 34 4 20 7 21Z"/>
    </defs>
    <path fill="url(#sky)" d="M0 0H360V1080H0Z"/>
    <circle cx="276" cy="99" r="52" fill="#ffdfab" opacity=".33"/>
    <circle cx="276" cy="99" r="35" fill="#fff1ba"/>
    <path fill="#fff4dd" opacity=".7" d="M0 65H129L80 60 64 54 29 60 0 59ZM360 87H241L289 83 318 76 360 81Z"/>
    <path fill="#938999" d="M0 95 59 140 118 106 237 171 329 114 360 133V316H0Z"/>
    <path fill="#f3f5e9" d="M0 190 58 122 85 143 163 39 186 70 197 68 251 147 276 140 360 227V325H0Z"/>
    <path fill="#8bb2c3" d="M163 39 186 70 197 68 251 147 276 140 360 227V310H0L58 122 65 173 116 135 89 199 160 85 146 99Z"/>
    <path fill="#4a748b" d="M163 39 176 98 195 123 192 99 239 174 260 182 298 234 208 191 172 129 151 152 165 91Z"/>
    <path fill="url(#rock)" d="M0 273 68 204 98 222 184 138 226 202 262 187 360 253V3080H0Z"/>
    <path fill="#f5faf2" opacity=".9" d="M0 273 68 204 98 222 184 138 226 202 262 187 360 253 285 225 299 248 219 218 188 177 157 223 160 192 95 259 65 226Z"/>
    <path fill="#28516a" opacity=".54" d="M0 361 68 238 41 328 64 303 0 447ZM360 242 288 277 317 266 244 391 331 311 308 374 360 336ZM0 505 113 368 57 487 76 470 0 613Z"/>
    <path fill="#a5cbce" opacity=".55" d="M0 458 97 338 51 422 81 396 0 505ZM360 348 305 401 332 391 266 484 360 406Z"/>
    <path fill="#32636c" d="M360 426 305 485 314 489 235 568 360 537ZM0 554 57 516 0 627Z"/>
    <g>
      <path fill="#d0ecfa" opacity=".8" d="M0 942 60 890 109 902 190 868 294 879 360 859V929L222 955 147 939 45 975 0 967Z"/>
      <path fill="#85baca" d="M0 942 60 890 98 898 58 904 52 928 41 914Z M360 860 314 904 292 910 256 932 296 896Z"/>
      <path fill="#e1eff5" opacity=".7" d="M0 413 112 306 61 385 70 401 13 479 0 500ZM360 479 299 530 311 530 244 635 322 565 360 545Z"/>
      {Array.from({length:100},(_,i)=><circle key={i} cx={(i*97)%360} cy={(i*139)%1050} r={1+i%3*.45} fill="white" opacity=".65"/>)}
    </g>

    <path fill="#d0e7e8" d="M0 655 92 535 65 598 90 601 13 760 0 789ZM360 620 309 674 321 687 248 805 318 766 360 706Z"/>
    <path fill="#2f5469" d="M0 685 83 603 36 764 0 804ZM360 683 278 820 302 826 360 790Z"/>
    <path fill="#3c696c" d="M0 970 70 1024 120 980 201 1075 280 1012 360 953V1302H0Z"/>
    <path fill="#568378" d="M0 1120 92 1158 162 1229 236 1145 360 1098V1750H0Z"/>
    <path fill="#274f53" d="M360 1152 268 1210 289 1264 247 1302 211 1420 360 1515Z"/>
    <path fill="#245750" d="M0 1234 135 1375 264 1497 360 1483V1840H0Z"/>
    <path fill="#447866" d="M0 1473 151 1610 292 1572 360 1532V2147H0Z"/>
    <path fill="#76bdbf" d="M360 1320 312 1405 281 1444 98 1443 0 1495V1556L121 1471 313 1463 360 1401Z"/>
    <path fill="#2a605b" d="M0 1828 114 1949 247 1808 360 1770V2371H0Z"/>
    <path fill="#649280" d="M0 2145 88 2081 193 2190 360 2005V2500H0Z"/>
    <path fill="#467672" d="M0 2190 105 2321 217 2305 360 2143V2610H0Z"/>
    {Array.from({length:14},(_,j)=><g key={j} fill={['#345d59','#214f49','#143f40','#2a5b54'][j%4]}>
      {Array.from({length:18},(_,k)=>{
        const i=j*18+k
        const edge=i*47%105
        const x=k%2 ? 360-edge : edge
        const scale=(.3+(i*17%19)/18)*Math.min(1,(j+2)*.24)
        const base=1050+j*112+edge*.35+(i*19%57)
        if(base>1320 && base<1570) return null
        return <use key={k} href="#fir" transform={`translate(${x} ${base-scale*60}) scale(${scale})`}/>
      })}
    </g>)}
    <g transform="translate(0 1000)">
      {[365,495,660,772,915].map((y,i)=><path key={y} transform={`translate(0 ${y})`}
        d="M0 0 Q90 -40 180 0 T360 0 V52 Q270 30 180 48 T0 44Z" fill="#d3efe3" opacity={0.10+i*.023}/>)}
      <path d="M360 380 Q340 390 315 435 L330 450 308 491 320 511 284 565 360 537Z" fill="#a3d8e6"/>
      <path d="M360 380 L319 434 334 450 312 491 324 511 288 564" fill="none" stroke="#ebfcfa" strokeWidth="5"/>
      <g transform="translate(22 706)">
        <path d="M0 28H60V62H0Z" fill="#723e2a"/><path d="M-7 30 13 7H45L66 30Z" fill="#d89e61"/>
        <path d="M9 39h12v13H9ZM38 39h12v13H38Z" fill="#ffe395"/>
      </g>
    </g>
    <g transform="translate(0 2000)">
    <path fill="#568e80" d="M0 585 95 665 203 626 283 546 360 506V960H0Z"/>
    <path fill="#2c6963" d="M0 620 104 717 360 569V868H0Z"/>
    <path fill="#184c50" d="M0 690 177 806 360 676V964H0Z"/>
    <path fill="#4a9ca0" d="M0 834H360V1014H0Z"/>
    <path stroke="#bce6ce" opacity=".6" strokeWidth="2" d="M0 849H96M43 869H160M265 851H359M192 876H307M80 891H197M0 911H119"/>
    <path fill="#326154" d="M0 865 90 910 256 899 360 846V1080H0Z"/>
    <path fill="#153f40" d="M0 949 169 976 360 908V1080H0Z"/>
    {[0,1,2,3].map(layer => <g key={layer} fill={['#397569','#245956','#103e41','#092e34'][layer]}>
      {Array.from({length:34},(_,i)=>{
        const x=i%2 ? 360-(i*27%115) : i*27%115
        const edge=Math.min(x,360-x)
        const scale=(layer+1)*(.22+(i*17%11)/26)
        return <use key={i} href="#fir" transform={`translate(${x} ${[570,704,791,964][layer]+edge*.52-scale*60+(i*11%47)}) scale(${scale})`}/>
      })}
    </g>)}
    <path fill="#082c32" d="M0 964 60 978 124 1022 258 990 360 959V1080H0Z"/>
    <path fill="#ed9344" d="M218 1036 244 991 288 997 316 1033 269 1042Z"/>
    <path fill="#ffcd69" d="M218 1036 244 991 269 1042Z"/>
    <path fill="#763f35" d="M232 1037 244 1007 258 1040Z"/>
    <path stroke="#fddca0" d="M205 1043 244 991 282 1049M288 997 328 1039" fill="none"/>
    <path fill="#ffcb78" d="m187 1038-6-10 5 2 1-13 8 13-2 8Z"/>
    </g>
    <path d={trail} fill="none" stroke="#173b46" strokeWidth="13" opacity=".45"/>
    <path d={trail} fill="none" stroke="#fff1ca" strokeWidth="4" strokeDasharray="4 10" strokeLinecap="round"/>
  </svg>
})

export default function Ascent({stops,target,folded,toggle,open}:Props) {
  const panel=useRef<HTMLElement>(null)
  const [zone,setZone]=useState(Math.floor(target/5))
  const done=stops.filter(s=>s.done).length
  function locate() {
    const view=panel.current
    if(!view) return
    const anchor=view.querySelector<HTMLElement>('[aria-current="step"]')
    if(anchor) view.scrollTop=anchor.offsetTop-view.clientHeight*(folded ? .4 : .58)
  }
  function updateZone(){
    const view=panel.current
    if(!view || folded) return
    const center=height*(view.scrollTop+view.clientHeight*.5)/view.scrollHeight
    setZone(Math.max(0, Math.min(peaks.length-1,Math.floor((y(0)+100-center)/1000))))
  }
  useLayoutEffect(()=>{ locate(); updateZone() },[target,folded])
  return <div className="expedition">
    <div className="summit">
      <small>{folded?'EXPEDICIÓN COMPLETA':'TRAMO 0'+(zone+1)+' · GRAMÁTICA'}</small>
      <h1>{folded?'Todas las paradas':peaks[zone]}</h1>
      <button onClick={toggle} aria-expanded={!folded} aria-controls="trail">{folded?'Ver mapa':'Plegar'}</button>
      <div className="track"><div style={{width: done*100/stops.length+'%'}}/></div>
      <p>{done}/{stops.length} completadas <span>{folded?'Índice de ruta':'↑ Sube hacia la cima'}</span></p>
    </div>
    <nav id="trail" ref={panel} onScroll={updateZone} aria-label="Ruta de aprendizaje" className={folded?'compact':'viewport'} key={String(folded)}>
      <div className="trail">
        {!folded && <Landscape/>}
        {stops.map((s,n)=>{
          const title=stages[n][0]
          const final=n===stops.length-1
          return <button key={title} className={'node '+(s.done?'done ':'')+(isGoal(n)?'goal':'')} aria-current={n===target?'step':undefined}
            style={{top:y(n)*100/height+'%'}} onClick={()=>open(n)}>
            <i>{s.done?'✓':final?'⚑':isGoal(n)?'◆':String(n).padStart(2,'0')}</i>
            <span>{title}<small>{s.pending?'Reanudar · '+s.count+'/'+s.size:s.best!==undefined?'Récord · '+s.best+'/'+s.size:(isGoal(n)?'Reto · ':'')+s.size+' ejercicios'}</small></span>
          </button>
        })}
      </div>
    </nav>
    <button className="locate" onClick={locate}>◎ Mi parada · {stages[target][0]}</button>
  </div>
}
