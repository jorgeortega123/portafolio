import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { fetchPublishedArticles } from "../lib/blog/api.server";

/**
 * Las URLs son las mismas que tenía el sitio en Next.js: inglés sin prefijo y
 * /es-ES/... y /zh-CN/... para los otros idiomas. El blog y el panel van sin
 * prefijo y en español.
 */
const PREFIXES = [
  { prefix: "", id: "en" },
  { prefix: "es-ES/", id: "es" },
  { prefix: "zh-CN/", id: "zh" },
];

const localized = PREFIXES.flatMap(({ prefix, id }) => [
  prefix
    ? route(prefix.slice(0, -1), "routes/home.tsx", { id: `home-${id}` })
    : index("routes/home.tsx", { id: `home-${id}` }),
  route(`${prefix}proyecto/:slug`, "routes/proyecto.tsx", { id: `proyecto-${id}` }),
  route(`${prefix}trabajo/:slug`, "routes/trabajo.tsx", { id: `trabajo-${id}` }),
  route(`${prefix}proyect`, "routes/proyect.tsx", { id: `proyect-${id}` }),
]);

/**
 * Con `ssr: false`, una ruta con loader debe tener al menos una página
 * pre-renderizada: /blog/:slug solo se registra si hay artículos publicados.
 * Si la API no responde se registra igual (en el build, el prerender fallará
 * con un error claro; en desarrollo, la página dará el error al abrirla).
 */
const hasArticles = await fetchPublishedArticles().then(
  (articles) => articles.length > 0,
  () => true,
);

export default [
  ...localized,
  route("blog", "routes/blog-index.tsx"),
  route("blog/vista-previa", "routes/blog-preview.tsx"),
  ...(hasArticles ? [route("blog/:slug", "routes/blog-post.tsx")] : []),
  route("admin", "routes/admin.tsx"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
  route("sitemap-blog.xml", "routes/sitemap-blog.xml.ts"),
  route("llms.txt", "routes/llms.txt.ts"),
  route("llms-full.txt", "routes/llms-full.txt.ts"),
  route("llm.txt", "routes/llm.txt.ts"),
  route("portfolio.json", "routes/portfolio.json.ts"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
