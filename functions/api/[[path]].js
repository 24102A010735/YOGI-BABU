// Read-only fast path. Never accept a client-provided RPC name or a destination host.
function plan(url) {
  const path=url.pathname.slice(4)
  const privateReads={'/me':'me','/saved':'saved','/resume':'resume'}
  if(!url.search && Object.hasOwn(privateReads,path)) return [true,{p_action:privateReads[path]}]
  if(!url.search && path==='/subjects') return [false,{p_action:'list',p_search:''}]
  const match=path.match(/^\/subjects\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(\/.*)$/i)
  if(!match)return
  const [,p_subject,part]=match
  if(!url.search && part==='/modules')return [false,{p_action:'outline',p_subject}]
  const article=part.match(/^\/modules\/([1-9]\d{0,5})\/topics\/([A-Za-z0-9_-]{1,200})$/)
  if(!url.search && article)return [false,{p_action:'article',p_subject,p_module:Number(article[1]),p_topic:article[2]}]
  const params=url.searchParams
  const p_mode=params.get('mode')??'questions'
  if(!['exam','questions'].includes(p_mode))return
  const only=keys=>[...params.keys()].every(k=>keys.includes(k)&&params.getAll(k).length===1)
  const p_order=params.get('order')??'original'
  if(part==='/questions'&&only(['mode','order'])&&['original','priority','topic'].includes(p_order))
    return [true,{p_action:'bank',p_subject,p_mode,p_order,p_module:null,p_marks:null}]
  const answer=part.match(/^\/modules\/([1-9]\d{0,5})\/questions\/([1-9]\d{0,5})$/)
  if(answer&&only(['mode']))return [true,{p_action:'answer',p_subject,p_module:Number(answer[1]),p_question:Number(answer[2]),p_mode}]
}

async function readStudy(request,source,env,fail){
  if(request.method!=='GET'||env.YB_FAST_READS==='off')return
  const route=plan(source)
  if(!route)return
  const [member,body]=route
  const token=request.headers.get('authorization')
  if(member&&!/^Bearer [a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+$/i.test(token||''))return fail(401)
  const root='https://hygvlwihekuvmpmxkmag.supabase.co'
  const key=env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if(env.VITE_SUPABASE_URL?.trim().replace(/\/$/,'')!==root||!key?.startsWith('sb_publishable_'))return
  const headers={'content-type':'application/json',apikey:key}
  if(member)headers.authorization=token
  const stop=new AbortController()
  const timer=setTimeout(()=>stop.abort(),12000)
  try{
    const fn=member?'yb_study_v1':'yb_catalog_v1'
    const r=await fetch(root+'/rest/v1/rpc/'+fn,{method:'POST',headers,body:JSON.stringify(body),redirect:'manual',signal:stop.signal})
    if([401,403,429].includes(r.status))return fail(r.status)
    if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return
    const value=await r.json()
    if(value===null&&body.p_action!=='resume')return fail(404)
    return Response.json(value,{headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff','x-yb-route':'direct'}})
  } catch { return } finally {clearTimeout(timer)}
}
// Only the Yogi Babu API uses Pages Functions. No cookies or third-party URLs.
export async function onRequest({request,env={}}) {
  const source = new URL(request.url)
  const fail = status => new Response(JSON.stringify({detail:'Study API unavailable'}), {
    status, headers:{'content-type':'application/json','cache-control':'no-store'}
  })
  if (!source.pathname.startsWith('/api/')) return fail(404)
  if (!['GET','HEAD','POST','PUT','PATCH','DELETE'].includes(request.method)) return fail(405)
  const fast=await readStudy(request,source,env,fail)
  if(fast)return fast
  const target = new URL('https://yogi-babu.onrender.com')
  target.pathname = source.pathname
  target.search = source.search
  const headers = new Headers()
  for (const key of ['accept','authorization','content-type']) {
    if(request.headers.has(key)) headers.set(key,request.headers.get(key))
  }
  try {
    const response = await fetch(target.href, {
      method: request.method, headers, redirect:'manual', body: request.body,
      cache:'no-store'
    })
    if(response.status >= 300 && response.status < 400) return fail(502)
    const out = new Headers({'x-yb-route':'render','cache-control':'private, no-store','x-content-type-options':'nosniff'})
    for(const key of ['content-type','retry-after','www-authenticate']) {
      if(response.headers.has(key)) out.set(key,response.headers.get(key))
    }
    return new Response(response.body,{status:response.status,headers:out})
  } catch { return fail(502) }
}
