// Bounded read-only ZIP preview. Files are never extracted onto the device.
const MB=1024*1024, decoder=new TextDecoder('utf-8',{fatal:true})
function check(ok,message){if(!ok) throw Error(message)}
const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let j=0;j<8;j++) n=n&1?0xedb88320^(n>>>1):n>>>1
  return n>>>0
})
async function unpack(file){
  check(file.size>=22 && file.size<=50*MB,'Choose a ZIP up to 50 MB.')
  const raw=await file.arrayBuffer(), view=new DataView(raw)
  const u16=i=>view.getUint16(i,true), u32=i=>view.getUint32(i,true)
  let end=raw.byteLength-22
  while(end>=0 && end>=raw.byteLength-65557 && u32(end)!==0x06054b50) end--
  check(end>=0 && end+22+u16(end+20)===raw.byteLength && !u32(end+4),'Use a standard single ZIP archive.')
  let p=u32(end+16),total=0
  const n=u16(end+10),files=new Map(),names=new Set()
  check(n>0 && n<=1500 && p+u32(end+12)===end,'Unsupported ZIP directory.')
  for(let i=0;i<n;i++){
    check(p+46<=end && u32(p)===0x02014b50 && !(u16(p+8)&1),'Invalid or encrypted ZIP.')
    const method=u16(p+10),size=u32(p+24),compressed=u32(p+20),offset=u32(p+42),crc=u32(p+16)
    const name=decoder.decode(raw.slice(p+46,p+46+u16(p+28)))
    p+=46+u16(p+28)+u16(p+30)+u16(p+32)
    check(name.length<=512 && !/[\\:\x00-\x1f]/.test(name) && !name.startsWith('/') && !name.includes('//') &&
      !name.split('/').some(x=>x==='..'||x==='.') && !names.has(name.toLowerCase()),'Unsafe or duplicate ZIP path.')
    names.add(name.toLowerCase())
    if(name.endsWith('/')){check(!size,'Invalid folder.');continue}
    check([0,8].includes(method)&&u32(offset)===0x04034b50 && u16(offset+8)===method &&
      decoder.decode(raw.slice(offset+30,offset+30+u16(offset+26)))===name,'Unsupported ZIP entry.')
    const start=offset+30+u16(offset+26)+u16(offset+28)
    total+=size
    check(start+compressed<=u32(end+16) && size<=50*MB && total<=150*MB,'ZIP exceeds safe preview limits.')
    let stream=file.slice(start,start+compressed).stream()
    if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
    const reader=stream.getReader(),data=new Uint8Array(size)
    let pos=0,c=-1
    for(;;){
      const {value,done}=await reader.read()
      if(done)break
      if(pos+value.length>size){await reader.cancel();throw Error('Invalid file size.')}
      data.set(value,pos);pos+=value.length
      for(const b of value)c=(c>>>8)^crcTable[(c^b)&255]
    }
    check(pos===size && (~c>>>0)===crc,'Damaged file: '+name)
    files.set(name,data)
  }
  check(p===end,'Invalid directory size.')
  const roots=[...files.keys()].filter(x=>/(^|\/)subject\.json$/.test(x))
  check(roots.length===1,'Select a website package with one subject.json.')
  const prefix=roots[0].slice(0,-12)
  check([...files.keys()].every(x=>x.startsWith(prefix)),'Remove files outside the subject folder.')
  return new Map([...files].map(([k,v])=>[k.slice(prefix.length),v]))
}

export async function inspectPackage(file){
  const files=await unpack(file)
  function json(key){
    const path=key+'.json'
    check(files.has(path),'Missing '+path)
    try{return JSON.parse(decoder.decode(files.get(path)))}catch{throw Error('Invalid JSON in '+path)}
  }
  const sub=json('subject'), rows=json('table-rows'), validation=json('validation'), orders=json('orders')
  const questions=json('questions'),answers=json('answers')
  json('topics')
  const code=sub.subject_code,title=sub.title
  check(typeof code==='string' && /^[A-Z]{3}$/.test(code) && typeof title==='string' && title.trim(),'Invalid subject title or code.')
  const unique=(items,label)=>{
    const ids=new Set(items)
    check(ids.size===items.length && items.length>0,'Empty or duplicate '+label)
    return ids
  }
  const modules=unique(rows.modules.map(m=>m.module_no),'modules')
  const topics=unique(rows.topics.map(t=>t.module_no+'/'+t.topic_id),'topics')
  for(const t of rows.topics)check(modules.has(t.module_no)&&(!t.parent_id||topics.has(t.module_no+'/'+t.parent_id)),'Invalid topic parent or module.')
  for(const b of rows.content_blocks)check(topics.has(b.module_no+'/'+b.topic_id),'Unlinked content block.')
  const id=q=>code+'_'+q.module_no+'_'+String(q.question_no).padStart(3,'0')
  const ids=unique(rows.questions.map(id),'questions')
  const match=(list,label)=>check(unique(list,label).size===ids.size && list.every(k=>ids.has(k)),'Question IDs differ in '+label)
  match(rows.answers.map(id),'answer rows')
  match(questions.map(q=>q.id),'questions.json')
  match(answers.map(a=>a.question_id),'answers.json')
  for(const key of ['original','topic','priority'])match(orders[key],key+' order')
  const byId=new Map(questions.map(q=>[q.id,q]))
  for(const q of rows.questions){
    const other=byId.get(id(q))
    check(modules.has(q.module_no)&&[2,8].includes(q.marks)&&typeof q.exam_ready==='boolean' &&
      (q.marks!==2||q.exam_ready)&&other.exam_ready===q.exam_ready&&other.marks===q.marks,'Check marks or exam flag for '+id(q))
  }
  const links=new Set()
  for(const x of rows.question_topics){
    check(ids.has(id(x))&&topics.has(x.topic_module_no+'/'+x.topic_id),'Invalid question link.')
    links.add(id(x))
  }
  check(links.size===ids.size,'Some questions have no topic.')
  const allowed=new Set(['subject.json','questions.json','answers.json','validation.json','orders.json','topics.json','table-rows.json'])
  for(const r of rows.resources){
    const path=r.local_path,bytes=files.get(path)
    check(!allowed.has(path)&&bytes?.length>0&&bytes.length===r.bytes,'Missing, duplicate or changed resource: '+path)
    const pdf=['textbook.pdf','question-answers.pdf'].includes(path)
    check(pdf?String.fromCharCode(...bytes.slice(0,5))==='%PDF-':/^images\/.+\.(png|jpe?g|webp)$/i.test(path)&&bytes.length<=5*MB,'Invalid resource: '+path)
    allowed.add(path)
  }
  check(allowed.has('textbook.pdf')&&allowed.has('question-answers.pdf')&&allowed.size===files.size,'Include both PDFs and only listed website files.')
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  const raw=decoder.decode(files.get('table-rows.json'))
  const reasons=[]
  if(validation.status!=='draft'||validation.import_allowed!==true||validation.publication_allowed!==false)
    reasons.push('The report must allow draft import only.')
  if(!Array.isArray(validation.unverified)||validation.unverified.length||validation.pending?.length||validation.failures?.length)
    reasons.push('Unresolved checks remain.')
  for(const field of ['technical_validation_status','academic_validation_status','source_permission_status','admin_approval_status']){
    if(validation[field]!=='PASS')reasons.push('Missing PASS for '+field.replaceAll('_',' ')+'.')
  }
  if(!/^[a-zA-Z0-9_-]{4,80}$/.test(validation.review_id||''))reasons.push('Missing review ID.')
  if(validation.rows_sha256!==await digestHex(new TextEncoder().encode(raw)))reasons.push('Missing or incorrect table-rows.json checksum.')
  const assets=new Map()
  for(const r of rows.resources){
    const bytes=files.get(r.local_path)
    const path=r.object_path
    const sig=String.fromCharCode(...bytes.slice(0,12))
    check(typeof path==='string'&&path.startsWith(code+'/v1/')&&!assets.has(path),'Resource must have a unique version 1 path.')
    const mime=path.endsWith('.pdf')&&sig.startsWith('%PDF-')?'application/pdf':
      path.endsWith('.png')&&sig.startsWith('\x89PNG\r\n\x1a\n')?'image/png':
      /\.jpe?g$/.test(path)&&sig.startsWith('\xff\xd8\xff')?'image/jpeg':
      path.endsWith('.webp')&&sig.startsWith('RIFF')&&sig.endsWith('WEBP')?'image/webp':null
    check(mime,'Check file signature: '+path)
    assets.set(path,{bytes,mime,bucket:r.bucket})
  }
  const blocks=[...rows.content_blocks.map(x=>x.block),...rows.answers.flatMap(a=>a.blocks),...rows.questions.flatMap(q=>q.figures||[])]
  for(const b of blocks){
    if(['image','diagram'].includes(b?.type))check(assets.has(b.src||b.path||b.image),'Unresolved illustration.')
    if(b?.type==='list')check(Array.isArray(b.items),'Broken list.')
    if(b?.type==='table')check(Array.isArray(b.rows)&&b.rows.every(Array.isArray)&&(!b.headers||Array.isArray(b.headers)),'Broken table.')
  }
  const selected=new Set(rows.questions.filter(q=>q.exam_ready).map(id))
  check(Array.isArray(orders.exam)&&orders.exam.length===selected.size&&new Set(orders.exam).size===selected.size&&orders.exam.every(k=>selected.has(k)),'Exam list differs from exam flags.')
  for(const q of rows.questions){
    const other=byId.get(id(q))
    check(other.text===q.prompt&&other.code==='#'+id(q)+'_'+(q.exam_ready?'T':'F')+'_'+q.marks,'Check question code or text for '+id(q))
  }
  return {code,title,key:code+'-'+hash+'.zip',modules:modules.size,topics:topics.size,questions:ids.size,
    exam:selected.size,resources:rows.resources.length,eligible:!reasons.length,reasons,assets,
    request:{p_title:title,p_report:validation,p_orders:orders,p_rows:raw}}
}
export async function digestHex(bytes){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
}
