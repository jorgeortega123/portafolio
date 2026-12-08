import type { Config } from "@react-router/dev/config";
import { portfolioPaths } from "./lib/portfolio";
import { fetchPublishedArticles } from "./lib/blog/api.server";

/**
 * Sitio 100 % estático para Cloudflare Pages: no hay servidor, cada página se
 * genera en el build (como el getStaticProps de Next.js). El blog se lee de la
 * API en ese momento; al publicar un artículo, la API dispara el deploy hook.
 */
export default {
  appDirectory: "app",
  ssr: false,
  async prerender() {
    const articles = await fetchPublishedArticles();
    return [
      ...portfolioPaths(),
      "/proyect",
      "/es-ES/proyect",
      "/zh-CN/proyect",
      "/blog",
      ...articles.map((a) => `/blog/${a.slug}`),
      "/blog/vista-previa",
      "/admin",
      "/404",
      "/sitemap.xml",
      "/sitemap-blog.xml",
      "/llms.txt",
      "/llms-full.txt",
      "/llm.txt",
      "/portfolio.json",
    ];
  },
} satisfies Config;
