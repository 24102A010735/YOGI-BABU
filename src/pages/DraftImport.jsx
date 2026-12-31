import { useState } from 'react'
import { client } from '../context/AuthContext'
import { inspectPackage, digestHex } from '../lib/packageReview'

async function run(item,step){
  const {data,error}=await client.rpc('yb_import_draft_v1',{...item.request,p_file:item.key,p_step:step})
  if(error)throw Error(error.code==='P0001'?error.message:'Import check failed. Verify staff access, SQL installation and package format. '+(error.code||''))
  if(data?.step!==step||data.questions!==item.questions||data.exam!==item.exam)throw Error('Check the Drafts tab before retrying. Unexpected import response.')
  return data
}

async function stage(path,asset){
  const store=client.storage.from(asset.bucket)
  const {error}=await store.upload(path,new Blob([asset.bytes],{type:asset.mime}),{contentType:asset.mime,upsert:false})
  if(error&&!/already exists|duplicate/i.test(error.message)&&Number(error.statusCode)!==409)
    throw Error('Upload failed for '+path+'. Retry with the same ZIP.')
  const {data}=await store.download(path)
  if(!data||await digestHex(await data.arrayBuffer())!==await digestHex(asset.bytes))
    throw Error('Could not verify '+path+'. No file was overwritten. Check private storage.')
}

export default function DraftImport({name}){
  const [status,setStatus]=useState('')
  const [busy,setBusy]=useState(false)
  const [ready,setReady]=useState(null)
  const [done,setDone]=useState(false)
  const [error,setError]=useState('')
  async function start(commit){
    if(busy)return
    setBusy(true);setReady(null);setError('');setStatus('Checking the stored ZIP…')
    try{
      const {data,error}=await client.storage.from('subject-inbox').download(name)
      if(error)throw Error('Could not read the private ZIP.')
      const item=await inspectPackage(data)
      if(item.key!==name)throw Error('The stored file does not match its name or digest.')
      if(!item.eligible)throw Error(item.reasons.join(' '))
      setStatus('Checking database compatibility…')
      if(!commit){
        await run(item,'check')
        setReady(item.key)
        setStatus(item.title+' · '+item.questions+' questions · '+item.exam+' Exam Ready · '+item.resources+' files. Checks passed. No draft saved.')
        return
      }
      if(ready!==item.key)throw Error('Check the package again.')
      await run(item,'prepare')
      let i=0
      for(const [path,asset] of item.assets){
        setStatus('Verifying file '+(++i)+' of '+item.resources+'…')
        await stage(path,asset)
      }
      setStatus('Saving draft…')
      const result=await run(item,'commit')
      if(!result.version_id)throw Error('Check the Drafts tab before retrying.')
      setDone(true)
      setStatus('Private draft saved. Refresh the dashboard and open Drafts. Students cannot see this version.')
    }catch(e){setError(e.message||'Import interrupted. Refresh Drafts before retrying.');setStatus('')}
    finally{setBusy(false)}
  }
  return <div className="my-3 space-y-2">
    {!done&&<button className="font-bold text-primary-700 disabled:opacity-50" disabled={busy} onClick={()=>start(false)}>Check for draft import</button>}
    {status&&<p role="status">{status}</p>}
    {error&&<p role="alert" className="break-words text-red-700">{error}</p>}
    {ready&&<button disabled={busy} className="btn-primary" onClick={()=>start(true)}>Create private draft</button>}
  </div>
}
