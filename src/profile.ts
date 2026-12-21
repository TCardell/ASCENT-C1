import {bank, MIX, STARS, select, practice} from './route'
type Attempt = { id: string; answer: string; ok: boolean; at: number }
export type Session = { reveal: boolean; queue: string[]; results: Attempt[]; history: Attempt[] }
export type Round = Session & { choices?: Record<string,string[]>; best?: number; review?: boolean }
export type Profile = { rounds: Record<number, Round>; active: number | null; lastStop?: number; stars?:string[] }

export function download(profile:Profile) {
  const blob=new Blob([JSON.stringify({app:'ASCENT-C1',version:1,profile})],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='ASCENT_C1_Profile_'+new Date().toISOString().slice(0,10)+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export function parseBackup(text:string):Profile {
  const data=JSON.parse(text)
  const p:Profile=data.profile
  const allowed=new Map(bank.map(q=>[q.id,q]))
  const invalid=()=>{throw new Error('Copia no válida')}
  if(data.app!=='ASCENT-C1'||data.version!==1||!p.rounds[0]||Array.isArray(p.rounds)) invalid()
  if(p.lastStop!==undefined && (!Number.isInteger(p.lastStop)||p.lastStop<0||p.lastStop>=MIX)) invalid()
  if(p.active!==null && (!Number.isInteger(p.active)||!p.rounds[p.active])) invalid()
  if(p.stars!==undefined && (!Array.isArray(p.stars)||p.stars.some(id=>!allowed.has(id)))) invalid()
  for(const [key,r] of Object.entries(p.rounds)){
    const n=Number(key)
    if(!Number.isInteger(n)||String(n)!==key||n<0||n>STARS) invalid()
    if(!Array.isArray(r.queue)||!r.queue.length||new Set(r.queue).size!==r.queue.length ||
       !Array.isArray(r.results)||!Array.isArray(r.history)||r.results.length>r.queue.length||
       typeof r.reveal!=='boolean'||(r.reveal&&!r.results.length)) invalid()
    if(r.best!==undefined && (!Number.isInteger(r.best)||r.best<0||r.best>bank.length)) invalid()
    const pool=n===MIX?practice.map(q=>q.id):n>MIX?bank.map(q=>q.id):
      n%5===4?bank.filter(q=>q.challenge&&q.group!>n-5&&q.group!<n).map(q=>q.id):select(n)
    for(const id of r.queue){
      if(!pool.includes(id)) invalid()
      const options=allowed.get(id)?.options
      const choices=r.choices?.[id]
      if(options && choices!==undefined && (!Array.isArray(choices)||choices.length!==options.length||options.some(o=>!choices.includes(o)))) invalid()
    }
    for(const a of [...r.results,...r.history]){
      if(!allowed.has(a.id)||typeof a.answer!=='string'||typeof a.ok!=='boolean'||!Number.isFinite(a.at)) invalid()
    }
    if(r.results.some((a,i)=>a.id!==r.queue[i])) invalid()
  }
  return p
}
