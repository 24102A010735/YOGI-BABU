import sample from './sample.json'
export function demo(path,method,body,user){
 const key='yb_local_demo_'+(user||'guest')
 const store=JSON.parse(localStorage.getItem(key)||'{}')
 const [subject]=sample['/subjects']
 if(Object.hasOwn(sample,path))return sample[path]
 if(path==='/saved')return store.saved?[subject]:[]
 if(path==='/saved/'+subject.id)store.saved=method==='PUT'
 else if(path==='/resume'){
   if(method==='GET')return store.resume||null
   store.resume={...body,subject_id:body.subject}
 }else throw Error('No such demo item.')
 localStorage.setItem(key,JSON.stringify(store))
 return true
}
