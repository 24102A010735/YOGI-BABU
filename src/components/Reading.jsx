import {useState,useEffect,useRef} from 'react'
import {useAuth,client} from '../context/AuthContext'
import {api} from '../lib/api'
let pending=Promise.resolve()
export function ResumeMarker({position}){
 const {user}=useAuth()
 const [failed,setFailed]=useState(false)
 const key=JSON.stringify(position)
 useEffect(()=>{
   if(!user||!position)return
   let active=true
   pending=pending.catch(()=>{}).then(async()=>{
     if(active && (await client.auth.getSession()).data.session?.user.id===user.id)
       await api('/resume','PUT',JSON.parse(key))
   }).catch(()=>{if(active)setFailed(true)})
   return ()=>{active=false}
 },[key,user?.id])
 return failed?<small role="alert">Your place could not be saved.</small>:null
}
function Picture({block}){
 const holder=useRef(null)
 const [near,show]=useState(false)
 useEffect(()=>{
   if(!holder.current || !('IntersectionObserver' in window)){show(true);return}
   const observer=new IntersectionObserver(entries=>{
     if(entries.some(x=>x.isIntersecting)){show(true);observer.disconnect()}
   },{rootMargin:'600px 0px'})
   observer.observe(holder.current)
   return ()=>observer.disconnect()
 },[])
 const [url,set]=useState('')
 const src=block.src||block.path||block.image
 useEffect(()=>{
   if(!near)return
   let active=true,object
   if(client&&typeof src==='string'&&/^[A-Z]{3}\/v[1-9]\d*\/(topics|questions|answers)\/[\w-]+\.(png|jpe?g|webp)$/.test(src))
    client.storage.from('academic-images').download(src).then(({data})=>{
       if(active&&data){object=URL.createObjectURL(data);set(object)}
    }).catch(()=>{})
   return ()=>{active=false;if(object)URL.revokeObjectURL(object)}
 },[src,near])
 return url?<img decoding="async" src={url} alt={block.alt||'Study illustration'} className="mx-auto max-w-full"/>:<p ref={holder}>{block.alt||'Illustration unavailable'}</p>
}
export default function Reading({blocks=[]}){
 return <div className="space-y-4 leading-relaxed text-slate-700">{blocks.map((b,i)=>{
   if(typeof b==='string')return <p key={i}>{b}</p>
   const text=b?.text??b?.content??b?.code??b?.formula
   switch(b?.type){
    case 'heading':return <h3 key={i} className="font-extrabold text-xl">{String(text)}</h3>
    case 'code':case 'formula':case 'equation':return <pre key={i} className="rounded-2xl p-5 bg-primary-50 overflow-auto">{String(text)}</pre>
    case 'diagram':case 'image':return <figure key={i}>
      <Picture key={b.src||b.path||b.image} block={b}/>
      {b.caption&&<figcaption className="mt-2 text-center text-sm text-slate-600">{b.caption}</figcaption>}
    </figure>
    case 'list': {
      const Tag=b.ordered?'ol':'ul'
      return <Tag key={i} className={b.ordered?'pl-6 list-decimal':'pl-6 list-disc'}>
        {(b.items||[]).map((v,j)=><li key={j}>{String(v)}</li>)}
      </Tag>
    }
    case 'table':return <div className="overflow-auto" key={i}><table>{b.headers&&<thead><tr>{b.headers.map((v,j)=><th key={j} className="p-2 border">{String(v)}</th>)}</tr></thead>}<tbody>{(b.rows||[]).map((r,j)=><tr key={j}>{r.map((v,k)=><td className="border p-2" key={k}>{String(v)}</td>)}</tr>)}</tbody></table></div>
    default:return Array.isArray(b?.items)?<ul className="pl-6 list-disc" key={i}>{b.items.map((v,j)=><li key={j}>{String(v)}</li>)}</ul>:<p className="whitespace-pre-line" key={i}>{String(text??'')}</p>
   }
 })}</div>
}
