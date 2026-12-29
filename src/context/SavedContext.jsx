import { createContext,useContext,useRef,useState } from 'react'
import { useLocation,useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { api,decorate } from '../lib/api'
import { useAsync } from '../lib/useAsync'
const Context=createContext(null)
export const useSaved=()=>useContext(Context)
export function SavedProvider({children}){
  const {user}=useAuth()
  return <Store key={user?.id||'guest'} user={user}>{children}</Store>
}
function Store({user,children}){
  const navigate=useNavigate(), loc=useLocation()
  const [error,setError]=useState('')
  const busy=useRef(false)
  const state=useAsync(async()=>user?(await api('/saved')).map(decorate):[])
  const saved=state.data||[]
  const isSubjectSaved=id=>saved.some(s=>s.id===id)
  async function toggleSubject(id){
    if(!user)return navigate('/signin',{state:{from:loc.pathname+loc.search}})
    if(busy.current||state.loading)return
    if(state.error){state.reload();return}
    busy.current=true
    try{
      await api('/saved/'+id,isSubjectSaved(id)?'DELETE':'PUT')
      state.reload()
    }catch(e){setError(e.message)}
    finally{busy.current=false}
  }
  const value={saved,isSubjectSaved,toggleSubject,savedSubjectIds:saved.map(x=>x.id),state}
  return <Context.Provider value={value}>
    {(error||state.error)&&<div className="p-3 bg-orange-50 text-center" role="alert">Bookmarks: {error||state.error} <button className="underline" onClick={()=>{setError('');state.reload()}}>Reload</button></div>}
    {children}
  </Context.Provider>
}
