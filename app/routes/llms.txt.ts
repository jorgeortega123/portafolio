import { dataPage } from "@/context/dataPage";
import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { portfolioSummary } from "@/lib/portfolio";
import { absoluteUrl } from "@/lib/site";

/** Resumen del sitio para LLMs (https://llmstxt.org). */
export async function loader() {
  const articles = await fetchPublishedArticles();
  const { trabajos, proyectos } = portfolioSummary();
  const line = (title: string, url: string, text: string) =>
    `- [${title}](${absoluteUrl(url)}): ${text.replace(/\s+/g, " ").slice(0, 180).trim()}`;

  const sections = [
    `# ${dataPage.nombre}`,
    `> Desarrollador de automatización e IA en Quito, Ecuador: agentes de IA sobre WhatsApp, ERPNext con facturación electrónica del SRI, integraciones con n8n e infraestructura propia en VPS con Docker. Contacto: ${dataPage.email}.`,
    `## Páginas\n\n- [Inicio](${absoluteUrl("/")}): perfil, experiencia, proyectos y contacto (también en ${absoluteUrl("/es-ES")} y ${absoluteUrl("/zh-CN")}).\n- [Blog](${absoluteUrl("/blog")}): artículos sobre automatización, IA y desarrollo para empresas.`,
    `## Trabajos\n\n${trabajos.map((t) => line(t.title, t.url, t.description)).join("\n")}`,
    `## Proyectos\n\n${proyectos.map((p) => line(p.title, p.url, p.description)).join("\n")}`,
  ];
  if (articles.length) {
    sections.push(
      `## Blog\n\n${articles.map((a) => line(a.title, `/blog/${a.slug}`, a.description)).join("\n")}`,
    );
  }
  return new Response(`${sections.join("\n\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
