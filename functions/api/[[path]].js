// Only the Yogi Babu API uses Pages Functions. No cookies or third-party URLs.
export async function onRequest({request}) {
  const source = new URL(request.url)
  const fail = status => new Response(JSON.stringify({detail:'Study API unavailable'}), {
    status, headers:{'content-type':'application/json','cache-control':'no-store'}
  })
  if (!source.pathname.startsWith('/api/')) return fail(404)
  if (!['GET','HEAD','POST','PUT','PATCH','DELETE'].includes(request.method)) return fail(405)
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
    const out = new Headers({'cache-control':'private, no-store','x-content-type-options':'nosniff'})
    for(const key of ['content-type','retry-after','www-authenticate']) {
      if(response.headers.has(key)) out.set(key,response.headers.get(key))
    }
    return new Response(response.body,{status:response.status,headers:out})
  } catch { return fail(502) }
}
