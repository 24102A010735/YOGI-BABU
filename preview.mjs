import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {extname} from 'node:path'
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'}
const files=new Map()
for(const key of readdirSync('dist',{recursive:true})){
  const type=types[extname(key)]
  if(type)files.set('/'+key.replaceAll('\\','/'),[type,readFileSync('dist/'+key)])
}
const server=createServer((req,res)=>{
  const [type,data]=files.get(req.url.split('?')[0])||files.get('/index.html')
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
  res.end(data)
})
server.listen(0,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/'
  console.log('Open '+url+'   Press Ctrl+C to stop.')
  if(process.platform==='win32')execFile('explorer.exe',[url],()=>{})
})
