#!/usr/bin/env node
/**
 * Prueba de la web ya construida, servida como en Cloudflare Pages:
 *   npm run build && npm run preview     (otra terminal)
 *   npm run test:e2e                     (BASE_URL=http://127.0.0.1:8788 por defecto)
 *
 * Revisa: rutas y redirecciones, 404 real, cabeceras, SEO de cada página del
 * sitemap (title, description, canonical, hreflang, JSON-LD), sitemaps,
 * robots.txt, llms.txt, portfolio.json y que todos los enlaces internos existan.
 */
const BASE = (process.env.BASE_URL ?? "http://127.0.0.1:8788").replace(/\/$/, "");
const SITE = "https://www.jorge.it.com";

let passed = 0;
let failed = 0;
const ok = (cond, label, detail) => {
  if (cond) passed++;
  else {
    failed++;
    console.log(`  ✗ ${label}${detail ? `\n      ${String(detail).slice(0, 400)}` : ""}`);
  }
  return cond;
};
const section = (t) => console.log(`\n${t}`);
const get = (path, init) => fetch(`${BASE}${path}`, { redirect: "manual", ...init });
const attr = (html, re) => re.exec(html)?.[1];
const toPath = (url) => url.replace(SITE, "") || "/";

// ------------------------------------------------------------------ rutas
section("Rutas y redirecciones");
for (const [path, status] of [
  ["/", 200],
  ["/es-ES", 200],
  ["/zh-CN", 200],
  ["/trabajo/jandrea", 200],
  ["/es-ES/trabajo/jandrea", 200],
  ["/zh-CN/proyecto/jet-match", 200],
  ["/proyect", 200],
  ["/blog", 200],
  ["/blog/vista-previa", 200],
  ["/admin", 200],
  ["/no-existe", 404],
  ["/blog/no-existe", 404],
  ["/trabajo/no-existe", 404],
]) {
  const res = await get(path);
  ok(res.status === status, `${path} → ${status}`, `recibido ${res.status}`);
}
const slash = await get("/blog/");
// Pages responde 308; Workers static assets, 307.
ok([301, 307, 308].includes(slash.status) && slash.headers.get("location")?.endsWith("/blog"), "/blog/ redirige a /blog");
const notFound = await (await get("/no-existe")).text();
ok(/noindex/.test(notFound), "la página 404 lleva noindex");
console.log(`  ${passed} correctas`);

// ------------------------------------------------------------------ cabeceras
section("Cabeceras");
const home = await (await get("/")).text();
const asset = attr(home, /<script[^>]+src="(\/_app\/[^"]+\.js)"/) ?? attr(home, /href="(\/_app\/[^"]+\.js)"/);
const assetRes = asset ? await get(asset) : null;
ok(assetRes?.headers.get("cache-control")?.includes("immutable"), "/_app/* con caché inmutable", asset);
ok((await get("/admin")).headers.get("x-robots-tag")?.includes("noindex"), "/admin con X-Robots-Tag noindex");
ok((await get("/blog/vista-previa")).headers.get("x-robots-tag")?.includes("noindex"), "/blog/vista-previa con X-Robots-Tag noindex");
ok((await get("/")).headers.get("x-content-type-options") === "nosniff", "nosniff");
ok((await get("/sitemap.xml")).headers.get("content-type")?.includes("xml"), "sitemap.xml como XML");
ok((await get("/llms.txt")).headers.get("content-type")?.includes("text/plain"), "llms.txt como texto");
ok((await get("/portfolio.json")).headers.get("content-type")?.includes("json"), "portfolio.json como JSON");
const sw = await (await get("/sw.js")).text();
ok(sw.includes("unregister"), "sw.js desactiva el service worker viejo de next-pwa");

// ------------------------------------------------------------------ robots y sitemaps
section("robots.txt y sitemaps");
const robots = await (await get("/robots.txt")).text();
ok(/Disallow: \/admin/.test(robots) && /Disallow: \/blog\/vista-previa/.test(robots), "robots bloquea /admin y la vista previa");
ok(robots.includes(`${SITE}/sitemap.xml`) && robots.includes(`${SITE}/sitemap-blog.xml`), "robots enlaza los dos sitemaps");
const locs = async (path) => [...(await (await get(path)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const mainUrls = await locs("/sitemap.xml");
const blogUrls = await locs("/sitemap-blog.xml");
ok(mainUrls.length >= 10, `sitemap.xml: ${mainUrls.length} URLs`);
// Sin artículos, /blog va con noindex y su sitemap queda vacío.
ok(blogUrls.length === 0 || blogUrls[0] === `${SITE}/blog`, `sitemap-blog.xml: ${blogUrls.length} URLs`);
const allUrls = [...new Set([...mainUrls, ...blogUrls])];
ok(allUrls.every((u) => u.startsWith(SITE) && (!u.endsWith("/") || u === `${SITE}/`)), "URLs absolutas, sin barra final");

// ------------------------------------------------------------------ SEO por página
section(`SEO de las ${allUrls.length} páginas del sitemap`);
const titles = new Map();
const internalLinks = new Set();
const blogIndexEmpty = blogUrls.length <= 1;
for (const url of allUrls) {
  const path = toPath(url);
  const res = await get(path);
  if (!ok(res.status === 200, `${path} responde 200`, res.status)) continue;
  const html = await res.text();
  const head = html.slice(0, html.indexOf("</head>"));
  const title = attr(head, /<title>([^<]*)<\/title>/);
  const description = attr(head, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(head, /<link rel="canonical" href="([^"]*)"/);
  const robotsMeta = attr(head, /<meta name="robots" content="([^"]*)"/) ?? "";
  // Artículos: seoTitle (≤ 60, lo controla el validador) + " | Jorge Ortega".
  ok(title && title.length >= 10 && title.length <= 75, `${path}: title (${title?.length})`, title);
  ok(description && description.length >= 50 && description.length <= 170, `${path}: description (${description?.length})`, description);
  ok(canonical === url, `${path}: canonical`, canonical);
  ok(path === "/blog" && blogIndexEmpty ? /noindex/.test(robotsMeta) : !/noindex/.test(robotsMeta), `${path}: robots ${robotsMeta || "(index)"}`);
  ok(/<meta property="og:image" content="https?:\/\//.test(head), `${path}: og:image absoluta`);
  ok((html.match(/<h1[\s>]/g) ?? []).length >= 1, `${path}: tiene h1`);
  const ld = [...head.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  });
  ok(ld.length > 0 && ld.every(Boolean), `${path}: JSON-LD válido (${ld.length})`);
  if (!path.startsWith("/blog")) {
    const langs = [...head.matchAll(/<link rel="alternate" hrefLang="([^"]+)"/gi)].map((m) => m[1]);
    ok(langs.includes("x-default") && langs.length >= 3, `${path}: hreflang (${langs.join(", ")})`);
  }
  if (path.startsWith("/blog/")) {
    const types = ld.map((d) => d?.["@type"]);
    ok(types.includes("BlogPosting") && types.includes("BreadcrumbList"), `${path}: BlogPosting + BreadcrumbList`);
    ok((html.match(/<h1[\s>]/g) ?? []).length === 1, `${path}: un solo h1`);
    ok(/<img [^>]*fetchpriority="high"/.test(html), `${path}: portada con fetchpriority alta`);
    ok([...html.matchAll(/<img [^>]*>/g)].filter((m) => m[0].includes("/blog-photos/")).every((m) => /alt="[^"]{15,}"/.test(m[0]) && /width="\d+"/.test(m[0])), `${path}: fotos con alt, width y height`);
    ok(!/"notes"|"pending"/.test(html), `${path}: no filtra notas internas`);
  }
  // El mismo título en otro idioma es correcto (hreflang); dentro de un idioma, no.
  const lang = attr(html, /<html lang="([^"]+)"/);
  if (title) titles.set(`${lang} ${title}`, [...(titles.get(`${lang} ${title}`) ?? []), path]);
  for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = m[1].replace(SITE, "");
    if (href.startsWith("/") && !href.startsWith("//")) internalLinks.add(href.split("#")[0].split("?")[0] || "/");
  }
}
const dupes = [...titles].filter(([, paths]) => paths.length > 1);
ok(dupes.length === 0, "titles únicos en cada idioma", JSON.stringify(dupes));

// ------------------------------------------------------------------ enlaces
section(`Enlaces internos (${internalLinks.size})`);
for (const href of [...internalLinks].sort()) {
  const res = await get(href);
  const status = [301, 307, 308].includes(res.status) ? (await get(res.headers.get("location").replace(BASE, ""))).status : res.status;
  ok(status === 200, `enlace ${href}`, `estado ${res.status}`);
}

// ------------------------------------------------------------------ otros
section("llms.txt y portfolio.json");
const llms = await (await get("/llms.txt")).text();
ok(llms.startsWith("# Jorge Ortega") && llms.includes("/es-ES/trabajo/jandrea"), "llms.txt describe el sitio");
const portfolio = await (await get("/portfolio.json")).json();
ok(portfolio.trabajos?.length > 0 && portfolio.proyectos?.length > 0 && portfolio.pages?.includes("/es-ES"), "portfolio.json para el validador del blog");

console.log(`\n${passed} correctas, ${failed} fallidas`);
process.exit(failed ? 1 : 0);
