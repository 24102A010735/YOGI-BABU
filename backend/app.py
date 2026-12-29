"""Yogi Babu local API. Only the publishable key and the caller's access token are used."""
import os, re
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated, Literal
from uuid import UUID

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, ConfigDict, model_validator

load_dotenv(Path(__file__).resolve().parents[1]/'.env.local', interpolate=False)
URL=os.getenv('VITE_SUPABASE_URL','').rstrip('/')
KEY=os.getenv('VITE_SUPABASE_PUBLISHABLE_KEY','')
@asynccontextmanager
async def lifespan(app):
    async with httpx.AsyncClient(timeout=20, follow_redirects=False) as client:
        app.state.client=client
        yield

app=FastAPI(title='Yogi Babu',version='7.0-local',lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=[f'http://localhost:{p}' for p in (5173,5174)],
                   allow_methods=['GET','PUT','DELETE'],allow_headers=['Authorization','Content-Type'])

@app.middleware('http')
async def no_cache(request, call_next):
    response=await call_next(request)
    response.headers['Cache-Control']='no-store'
    return response

def require_session(credentials: Annotated[HTTPAuthorizationCredentials|None, Depends(HTTPBearer(auto_error=False))]):
    if not credentials or not re.fullmatch(r'[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+',credentials.credentials):
        raise HTTPException(401,'Google sign-in required')
    return credentials.credentials

Session=Annotated[str,Depends(require_session)]
Mode=Literal['questions','exam']

async def rpc(action,token=None,**args):
    if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',URL) or not KEY.startswith('sb_publishable_'):
        raise HTTPException(503,'Check the website .env.local project URL and publishable key.')
    headers={'apikey':KEY}
    fn='yb_catalog_v1'
    if token:
        headers['Authorization']='Bearer '+token
        fn='yb_study_v1'
    payload={'p_action':action,**{'p_'+k:str(v) if isinstance(v,UUID) else v for k,v in args.items()}}
    try:
        r=await app.state.client.post(URL+'/rest/v1/rpc/'+fn,headers=headers,json=payload)
    except httpx.HTTPError:
        raise HTTPException(503,'Supabase connection unavailable') from None
    if r.status_code==404:
        raise HTTPException(503,'Check 006-API.sql and the Supabase Data API schema cache.')
    if r.status_code in (401,403,429):
        raise HTTPException(r.status_code,{401:'Check session or publishable key',403:'Access denied',429:'Try again later'}[r.status_code])
    if not r.is_success:
        raise HTTPException(502,'Database request failed. Check Supabase logs.')
    try:
        value=r.json() if r.content else None
    except ValueError:
        raise HTTPException(502,'Unexpected database response') from None
    if value is None and action!='resume':
        raise HTTPException(404,'Record unavailable')
    return value

@app.get('/health')
async def health():
    return {'api':'ok'}

@app.get('/ready')
async def ready():
    rows=await rpc('list')
    if not isinstance(rows,list):
        raise HTTPException(502,'Unexpected catalog format')
    return {'api':'ok','catalog':'connected','published_subjects':len(rows)}

@app.get('/subjects')
async def subjects(search: str=Query('',max_length=100)):
    return await rpc('list',search=search.strip())

@app.get('/subjects/{subject}/modules')
async def outline(subject: UUID):
    return await rpc('outline',subject=subject)

@app.get('/subjects/{subject}/modules/{module}/topics/{topic}')
async def article(subject: UUID,module:int,topic:str):
    return await rpc('article',subject=subject,module=module,topic=topic)

@app.get('/me')
async def profile(token: Session):
    return await rpc('me',token)

@app.get('/subjects/{subject}/questions')
async def bank(subject: UUID,token: Session,mode:Mode='questions',
               order:Literal['original','priority','topic']='original',
               module:int|None=Query(None,ge=1,le=2147483647),
               marks:Literal['2','8']|None=None):
    return await rpc('bank',token,subject=subject,mode=mode,order=order,module=module,marks=int(marks) if marks else None)

@app.get('/subjects/{subject}/modules/{module}/questions/{question}')
async def answer(subject: UUID,module:int,question:int,token:Session,mode:Mode='questions'):
    return await rpc('answer',token,subject=subject,module=module,question=question,mode=mode)

@app.get('/saved')
async def saved(token:Session):
    return await rpc('saved',token)

@app.put('/saved/{subject}')
async def save(subject:UUID,token:Session):
    return await rpc('save',token,subject=subject)

@app.delete('/saved/{subject}')
async def unsave(subject:UUID,token:Session):
    return await rpc('unsave',token,subject=subject)

class Position(BaseModel):
    model_config=ConfigDict(extra='forbid')
    subject:UUID
    module:int=Field(ge=1,le=2147483647)
    mode:Literal['topic','questions','exam']
    topic:str|None=Field(None,min_length=1,max_length=200)
    question:int|None=Field(None,ge=1,le=999)
    @model_validator(mode='after')
    def check_target(self):
        if (self.topic is not None)!=(self.mode=='topic') or (self.question is not None)!=(self.mode!='topic'):
            raise ValueError('Supply exactly the topic or question for the selected mode')
        return self

@app.get('/resume')
async def resume(token:Session):
    return await rpc('resume',token)

@app.put('/resume')
async def remember(position:Position,token:Session):
    return await rpc('remember',token,**position.model_dump())

@app.get('/admin/drafts')
async def drafts(token:Session):
    return await rpc('reviews',token)
