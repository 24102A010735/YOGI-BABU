import { BookOpen, Code2, Layers, Network } from 'lucide-react'
import { client } from '../context/AuthContext'
const base = import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000'
// Share simultaneous public requests only. Never reuse completed or signed-in responses.
const inFlight=new Map()
export function api(path,method='GET',body){
  if(method!=='GET'||body!==undefined||!(path==='/subjects'||/^\/subjects\/[a-f0-9-]+\/modules$/i.test(path)))
    return requestApi(path,method,body)
  if(!inFlight.has(path)) inFlight.set(path,requestApi(path).finally(()=>inFlight.delete(path)))
  return inFlight.get(path)
}
async function requestApi(path, method='GET', body) {
  const headers={}
  let user
  if(!path.startsWith('/subjects') || path.includes('/questions')){
    const session=(await client?.auth.getSession())?.data?.session
    const token=session?.access_token
    user=session?.user?.id
    if(!token) throw Error('Please sign in again.')
    headers.Authorization='Bearer '+token
  }
  if(import.meta.env.DEV && import.meta.env.MODE==='demo' && path!=='/me')return (await import('./demo')).demo(path,method,body,user)
  if(body) headers['Content-Type']='application/json'
  let result
  try {
    result=await fetch(base+path,{method,headers,body:JSON.stringify(body),signal:AbortSignal.timeout(method === 'GET' ? 90000 : 25000),redirect:'error'})
  } catch { throw Error('The study server may be starting. Please try again in a moment.') }
  if(!result.ok) throw Error(({401:'Please sign in again.',403:'This account cannot access that material.',404:'This material is unavailable.'})[result.status]||'The study service is unavailable. Please retry.')
  return result.json()
}

export const decorate=(s,i=0)=>({...s,name:s.title,icon:[Code2,BookOpen,Layers,Network][i%4],
  styles:{icon:['bg-primary-100 text-primary-700','bg-emerald-100 text-emerald-700','bg-orange-100 text-orange-700','bg-sky-100 text-sky-700'][i%4]}})
export const fetchSubjects=async()=> (await api('/subjects')).map(decorate)
export const roman=n=>['I','II','III','IV','V','VI','VII','VIII','IX','X'][n-1]||String(n)
export const routeId=(m,t)=>m+'~'+encodeURIComponent(t)
export function splitTopic(id){
  const at=id.indexOf('~')
  return {module:Number(id.slice(0,at)),topic:id.slice(at+1)}
}
export async function fetchCurriculum(id){
  const [catalog,outline]=await Promise.all([fetchSubjects(),api('/subjects/'+id+'/modules')])
  const subject=catalog.find(s=>s.id===id)
  return subject?{subject,modules:outline.map(m=>({id:'module-'+m.module,number:m.module,roman:roman(m.module),title:m.title,
    topics:m.topics.map(t=>({...t,id:routeId(m.module,t.id),hasContent:true}))}))}:null
}
export async function fetchTopicContent(id,key){
  const x=splitTopic(key)
  return api('/subjects/'+id+'/modules/'+x.module+'/topics/'+encodeURIComponent(x.topic))
}
export const positionLink=p=>p.mode==='topic'?'/subject/'+p.subject_id+'/topic/'+routeId(p.module,p.topic):
  '/'+p.mode+'/'+p.subject_id+'?module='+p.module+'&q='+p.module+'-'+p.question
