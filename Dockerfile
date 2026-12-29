FROM node:24-bookworm-slim AS frontend
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY src ./src
COPY public ./public
COPY index.html vite.config.js tailwind.config.js postcss.config.js ./
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
RUN node -e "if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(process.env.VITE_SUPABASE_URL)||!process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_')) throw Error('Missing or invalid public Supabase credentials')" && npm run build

FROM python:3.13-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY backend/requirements.txt ./backend/
RUN python -m pip install --no-cache-dir -r backend/requirements.txt
COPY backend/app.py ./backend/
COPY serve.py .
COPY --from=frontend /build/dist ./dist
USER 10001
EXPOSE 10000
CMD ["sh","-c","exec python -m uvicorn serve:web --host 0.0.0.0 --port ${PORT:-10000} --no-access-log"]
