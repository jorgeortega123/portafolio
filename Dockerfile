# syntax=docker/dockerfile:1
# Alternativa a Cloudflare Pages: la web es estática (build/client), así que
# se sirve con nginx imitando a Pages (sin barra final, 404 real, cachés).

####################################################################
# 1) Build — Vite + React Router (prerender de todas las páginas)
####################################################################
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
# Variables públicas: se inlinean en el bundle en tiempo de build (llegan desde .env).
ARG NEXT_PUBLIC_APPLICATION_ID
ARG NEXT_PUBLIC_JS_KEY
ARG VITE_API_URL
# API de la que se leen los artículos publicados al construir.
ARG BLOG_API_URL
ENV NEXT_PUBLIC_APPLICATION_ID=$NEXT_PUBLIC_APPLICATION_ID \
    NEXT_PUBLIC_JS_KEY=$NEXT_PUBLIC_JS_KEY \
    VITE_API_URL=$VITE_API_URL \
    BLOG_API_URL=$BLOG_API_URL
RUN npm run build

####################################################################
# 2) Runner — nginx con los archivos estáticos (~50 MB)
####################################################################
FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build/client /usr/share/nginx/html
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
