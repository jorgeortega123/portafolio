# Web en Cloudflare (Vite + React Router)

La web ya no usa Next.js: es **Vite + React Router 7 en modo framework**, con
`ssr: false` y **prerender** de todas las páginas. El resultado (`build/client`)
son archivos estáticos que sirve el Worker **`jorge-portfolio`** con *static
assets* (lo mismo que Cloudflare Pages: `_headers`, `404.html`, URLs sin barra
final), en la cuenta donde está la zona `jorge.it.com`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Genera `build/client` (lee los artículos publicados de la API) |
| `npm run preview` | Sirve `build/client` igual que en producción, en http://127.0.0.1:8788 |
| `npm run typecheck` | Tipos (React Router + TypeScript) |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:e2e` | Prueba la web servida: rutas, 404, cabeceras, SEO de cada página, sitemaps y enlaces. Con `BASE_URL=https://www.jorge.it.com` prueba producción |
| `npm run deploy` | Build + `wrangler deploy` → producción |

Variables de build en `.env` (no se sube a git): `NEXT_PUBLIC_APPLICATION_ID`
y `NEXT_PUBLIC_JS_KEY` (claves públicas de Back4app del formulario de
contacto). Opcionales: `VITE_API_URL` y `BLOG_API_URL` (por defecto
`https://ai.jorge.it.com`).

## Dominio

- **www.jorge.it.com**: ruta `www.jorge.it.com/*` del Worker (`wrangler.toml`).
  El registro DNS de `www` sigue existiendo y pasa por el proxy de Cloudflare,
  pero el Worker responde todo: nada llega a Vercel.
- **jorge.it.com** (raíz): todavía apunta a Vercel, que redirige a `www`. Para
  sacarlo de Vercel (en el panel de Cloudflare, zona jorge.it.com):
  1. DNS → los registros `A` de `jorge.it.com` → activar el proxy (nube naranja).
  2. Reglas → Redirect Rules → plantilla **"Redirect from Root to WWW"**.
  Después ya se puede quitar el dominio del proyecto de Vercel.
- Opcional, para que el DNS quede limpio: borrar el registro `www` que apunta a
  Vercel y cambiar en `wrangler.toml` la ruta por
  `{ pattern = "www.jorge.it.com", custom_domain = true }` (Cloudflare crea el
  registro solo). El acceso de wrangler no puede borrar registros DNS.

## Reconstruir al publicar un artículo

La web es estática: un artículo publicado aparece cuando se vuelve a construir.
Hoy: `npm run deploy` después de publicar. Para que sea automático, conectar el
repo en Workers & Pages → `jorge-portfolio` → Settings → Builds (build
`npm run build`, deploy `npx wrangler deploy`) y guardar la URL del hook como
secreto `PAGES_DEPLOY_HOOK_URL` del Worker `jorge-server`.

## Cómo funciona

- `app/routes.ts`: rutas. Inglés sin prefijo, `/es-ES/…` y `/zh-CN/…` (las
  mismas URLs que tenía Next.js). El blog y el panel van sin prefijo y en español.
- `react-router.config.ts`: lista de páginas a prerenderizar (portafolio + blog).
- `scripts/postbuild.mjs`: deja cada página como `ruta.html` (se sirve sin
  barra final) y comprueba el `404.html`.
- `public/_headers`: caché inmutable de `/_app/*`, `noindex` de `/admin` y
  `/blog/vista-previa`, cabeceras de seguridad.
- `public/sw.js`: desactiva el service worker viejo de next-pwa en los
  navegadores que lo tenían instalado.
- SEO: `lib/seo.ts` (title, description ≤ 160, canonical, hreflang, Open Graph,
  JSON-LD), `sitemap.xml`, `sitemap-blog.xml` (con imágenes), `robots.txt`,
  `llms.txt` y `portfolio.json` (lo usa el validador del blog).

## Docker (alternativa)

`docker compose up --build` construye la web y la sirve con nginx en el puerto
3000, con el mismo comportamiento (`nginx.conf`).
