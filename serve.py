"""Production entrypoint. Serve the React application and its API on one origin."""
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.gzip import GZipMiddleware
from backend.app import app as api, lifespan, URL, KEY
import re

if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co', URL) or not KEY.startswith('sb_publishable_'):
    raise RuntimeError('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the web service.')
dist=Path(__file__).resolve().parent/'dist'
web=FastAPI(lifespan=lambda _: lifespan(api),openapi_url=None,docs_url=None,redoc_url=None)
web.add_middleware(GZipMiddleware,minimum_size=1024)
web.mount('/api',api)
web.mount('/assets',StaticFiles(directory=dist/'assets'),name='assets')

@web.middleware('http')
async def headers(req:Request,call_next):
    res=await call_next(req)
    res.headers['X-Content-Type-Options']='nosniff'
    res.headers['Referrer-Policy']='no-referrer'
    res.headers['X-Frame-Options']='DENY'
    if req.url.path.startswith('/assets/') and res.status_code==200:
        res.headers['Cache-Control']='public,max-age=31536000,immutable'
    else:
        res.headers['Cache-Control']='no-store'
    return res

@web.get('/{path:path}')
async def page(path:str):
    if path in ('favicon.svg','icons.svg','favicon.ico'):
        return FileResponse(dist/('favicon.svg' if path=='favicon.ico' else path))
    if path.split('/')[0]=='api' or '.' in path or path.startswith('assets/'):
        raise HTTPException(404)
    return FileResponse(dist/'index.html')
