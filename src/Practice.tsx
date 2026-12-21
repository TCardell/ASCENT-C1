import { useState } from 'react'
import { download,parseBackup,type Profile } from './profile'
import { MIX, stages, shuffle, mixedRound } from './route'

export default function Practice({profile,start,restore}:{
  profile:Profile; start:(n:number,ids?:string[])=>void; restore:(p:Profile)=>void
}) {
  const [message,setMessage]=useState('')
  const history=Object.values(profile.rounds).flatMap(r=>r.history).sort((a,b)=>a.at-b.at)
  const latest=new Map(history.map(a=>[a.id,a.ok]))
  const misses=[...latest].filter(([,ok])=>!ok).map(([id])=>id)
  const mixed=mixedRound(profile.rounds[MIX]?.history??[])
  const options=[mixed,misses,profile.stars??[]]
  return <>
    <section><small>ENTRENAMIENTO</small><h1>Práctica libre</h1>
      <p>{latest.size} {latest.size===1?'ejercicio visto':'ejercicios vistos'} · {history.length} {history.length===1?'respuesta':'respuestas'}</p>
    </section>
    <article>
      {options.map((list,i)=>{
        const n=MIX+i
        const round=profile.rounds[n]
        const ongoing=round && (round.reveal||round.results.length<round.queue.length)
        return <button key={n} disabled={!ongoing&&!list.length}
          onClick={()=>start(n,ongoing?undefined:shuffle(list))}>
          {stages[n][0]} · {ongoing?'Reanudar '+round.results.length+'/'+round.queue.length:list.length}
        </button>
      })}
      <p>La práctica mixta prioriza ejercicios que aún no han salido en este modo. Un fallo sale de la lista al acertarlo. Usa la estrella para guardar preguntas.</p>
      <details>
        <summary>Copias de seguridad</summary>
        <p>Exporta tu historial antes de cambiar de navegador o de dispositivo. Al importar se sustituye el progreso local.</p>
        <button onClick={()=>download(profile)}>Exportar progreso</button>
        <label>Importar copia JSON
          <input type="file" accept=".json,application/json" onChange={async e=>{
            const file=e.target.files?.[0]
            e.target.value=''
            if(!file)return
            try {
              const next=parseBackup(await file.text())
              const count=Object.values(next.rounds).reduce((sum,r)=>sum+r.history.length,0)
              if(confirm('Esta copia tiene '+count+' respuestas. ¿Sustituir las '+history.length+' respuestas actuales?')) restore(next)
            } catch {setMessage('Copia incompatible o dañada. Se conserva tu progreso.')}
          }}/>
        </label>
        <p role="status">{message}</p>
      </details>
    </article>
  </>
}
