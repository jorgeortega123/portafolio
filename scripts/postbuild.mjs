/**
 * Ajusta la salida estática de React Router para Cloudflare (Workers static
 * assets o Pages, que sirven igual los archivos):
 *
 * 1. "carpeta/index.html" -> "carpeta.html": Pages sirve /carpeta/index.html en
 *    /carpeta/ (con barra) y redirige /carpeta a /carpeta/. Las URLs del sitio
 *    (las de Next.js, el sitemap y los canonical) van sin barra final, así que
 *    cada página se guarda como "ruta.html" y Pages la sirve en /ruta.
 * 2. "404/index.html" -> "404.html": la página que Pages devuelve (con estado
 *    404) para cualquier ruta que no exista.
 * 3. Borra __spa-fallback.html (todas las páginas están pre-renderizadas) y los
 *    .data de las rutas de recursos (sitemaps, llms.txt, portfolio.json).
 */
import { existsSync, readdirSync, renameSync, rmSync, rmdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = new URL("../build/client/", import.meta.url).pathname;
if (!existsSync(join(OUT, "index.html"))) {
  console.error("postbuild: no existe build/client/index.html; ¿falló el build?");
  process.exit(1);
}

const moved = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "_app" || name === "assets") continue;
      walk(full);
      const index = join(full, "index.html");
      if (existsSync(index)) {
        const target = `${full}.html`;
        renameSync(index, target);
        moved.push(relative(OUT, target));
        if (readdirSync(full).length === 0) rmdirSync(full);
      }
    }
  }
}
walk(OUT);

rmSync(join(OUT, "__spa-fallback.html"), { force: true });
for (const resource of ["sitemap.xml", "sitemap-blog.xml", "llms.txt", "llms-full.txt", "llm.txt", "portfolio.json"]) {
  rmSync(join(OUT, `${resource}.data`), { force: true });
}

if (!existsSync(join(OUT, "404.html"))) {
  console.error("postbuild: falta 404.html");
  process.exit(1);
}
console.log(`postbuild: ${moved.length} páginas listas para Cloudflare (sin barra final) + 404.html`);
