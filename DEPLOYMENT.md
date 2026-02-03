# Deployment Guide

This guide explains how to deploy the Community Feed prototype to various cloud platforms.

## Quick Deployment Options

### Option 1: Vercel (Recommended for Frontend)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Playto Community Feed"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite
   - Click "Deploy"
   - Your app will be live in ~2 minutes!

**Vercel Config** (auto-detected):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install"
}
```

---

### Option 2: Netlify

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify**:
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import from Git"
   - Select your repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Click "Deploy"

**netlify.toml** (optional):
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### Option 3: Railway

1. **Push to GitHub** (same as above)

2. **Deploy to Railway**:
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway auto-detects Vite
   - Click "Deploy"

---

### Option 4: GitHub Pages

1. **Install gh-pages**:
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update package.json**:
   ```json
   {
     "scripts": {
       "build": "vite build",
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     },
     "homepage": "https://<your-username>.github.io/<repo-name>"
   }
   ```

3. **Deploy**:
   ```bash
   npm run deploy
   ```

---

## Full-Stack Deployment (Backend + Frontend)

For a production deployment with the Django backend:

### Backend (Django + DRF)

**Option A: Railway**
```yaml
# railway.toml
[build]
  builder = "NIXPACKS"

[deploy]
  startCommand = "gunicorn myproject.wsgi:application"
  healthcheckPath = "/api/health/"
```

**Option B: Heroku**
```
# Procfile
web: gunicorn myproject.wsgi:application
release: python manage.py migrate
```

**Environment Variables**:
```
DATABASE_URL=postgresql://...
SECRET_KEY=your-secret-key
DEBUG=False
ALLOWED_HOSTS=your-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

### Frontend (React)

Deploy to Vercel/Netlify as described above, but update API endpoints:

```typescript
// src/config.ts
export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:8000/api';
```

**.env.production**:
```
VITE_API_URL=https://your-backend.railway.app/api
```

---

## Docker Deployment

### Frontend Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Backend Dockerfile (Django)

```dockerfile
FROM python:3.11-slim
WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . .

# Collect static files
RUN python manage.py collectstatic --noinput

# Run with gunicorn
CMD ["gunicorn", "myproject.wsgi:application", "--bind", "0.0.0.0:8000"]
```

### Docker Compose (Full Stack)

```yaml
version: '3.8'

services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: playto_community
      POSTGRES_USER: playto
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    depends_on:
      - db
    environment:
      DATABASE_URL: postgresql://playto:${DB_PASSWORD}@db:5432/playto_community
      SECRET_KEY: ${SECRET_KEY}
      DEBUG: "False"
    ports:
      - "8000:8000"

  frontend:
    build: ./frontend
    depends_on:
      - backend
    environment:
      VITE_API_URL: http://backend:8000/api
    ports:
      - "80:80"

volumes:
  postgres_data:
```

**Deploy with Docker Compose**:
```bash
docker-compose up -d
```

---

## Performance Optimization for Production

### Frontend

1. **Enable Gzip Compression** (Nginx):
   ```nginx
   gzip on;
   gzip_types text/css application/javascript application/json;
   ```

2. **Add Caching Headers**:
   ```nginx
   location /assets/ {
       expires 1y;
       add_header Cache-Control "public, immutable";
   }
   ```

3. **Enable HTTP/2**:
   ```nginx
   listen 443 ssl http2;
   ```

### Backend

1. **Use Production Database** (PostgreSQL, not SQLite)

2. **Enable Redis Caching**:
   ```python
   CACHES = {
       'default': {
           'BACKEND': 'django.core.cache.backends.redis.RedisCache',
           'LOCATION': 'redis://redis:6379/1',
       }
   }
   ```

3. **Add Database Connection Pooling**:
   ```python
   DATABASES = {
       'default': {
           'ENGINE': 'django.db.backends.postgresql',
           'OPTIONS': {
               'connect_timeout': 10,
               'options': '-c statement_timeout=30000'
           }
       }
   }
   ```

4. **Static Files via CDN**:
   ```python
   AWS_S3_CUSTOM_DOMAIN = f'{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com'
   STATIC_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/static/'
   ```

---

## Monitoring & Logging

### Frontend (Vercel)
- Built-in analytics available
- Error tracking via Sentry:
  ```bash
  npm install @sentry/react
  ```

### Backend (Railway/Heroku)
- Logs: `railway logs` or `heroku logs --tail`
- Performance monitoring: New Relic, DataDog
- Error tracking: Sentry for Django

---

## Cost Estimates (Free Tiers)

| Service | Free Tier | Limits |
|---------|-----------|--------|
| **Vercel** | Yes | 100 GB bandwidth/month |
| **Netlify** | Yes | 100 GB bandwidth/month |
| **Railway** | $5 credit/month | ~500 hours |
| **Heroku** | Eco ($5/month) | 1000 hours |
| **GitHub Pages** | Yes | 100 GB bandwidth/month |

**Recommended for Challenge**:
- Frontend: Vercel (fastest, best DX)
- Backend (if needed): Railway ($5 credit covers demo needs)
- Database: Railway PostgreSQL (included)

---

## Quick Deploy Checklist

- [ ] Code pushed to GitHub
- [ ] Environment variables configured
- [ ] Build command tested locally
- [ ] CORS settings updated (if backend exists)
- [ ] Custom domain configured (optional)
- [ ] SSL certificate enabled (auto on Vercel/Netlify)
- [ ] Test deployment live
- [ ] Share link with Playto team!

---

**Need help?** Check the platform-specific docs:
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)
