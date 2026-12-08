import { dataPage } from "@/context/dataPage";
import type { Article } from "@/lib/blog/types";
import { MESSAGES } from "@/lib/i18n";
import { itemPath, portfolioSummary, sectionItems } from "@/lib/portfolio";
import { absoluteUrl } from "@/lib/site";

/**
 * llms.txt (https://llmstxt.org): el sitio resumido en Markdown para que
 * ChatGPT, Claude, Perplexity y compañía lo entiendan y lo citen bien.
 *   /llms.txt       resumen con enlaces (también en /llm.txt)
 *   /llms-full.txt  todo: detalle de cada proyecto y los artículos del blog
 * Se generan en el build con los mismos textos de la web (messages/es-ES.json).
 */

const es = MESSAGES["es-ES"];
const en = MESSAGES["en-US"];

const clean = (text: string) => text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
/** Líneas de un bloque: `null` = se omite (las "" se quedan como línea en blanco). */
const lines = (...items: (string | null)[]) => items.filter((l): l is string => l !== null).join("\n");
const link = (title: string, path: string, text?: string) =>
  `- [${title}](${absoluteUrl(path)})${text ? `: ${clean(text)}` : ""}`;

function header(): string[] {
  return [
    `# ${dataPage.nombre} — programador y desarrollador de software en Quito, Ecuador`,
    `> ${es.meta.personDescription} Contacto: ${dataPage.email}.`,
    `${en.meta.personDescription} The site is available in English (${absoluteUrl("/")}), Spanish (${absoluteUrl("/es-ES")}) and Chinese (${absoluteUrl("/zh-CN")}). Contact: ${dataPage.email}.`,
    [
      "## Datos clave",
      "",
      `- Nombre: ${dataPage.nombre}`,
      ...es.about.facts.map((f) => `- ${f.k}: ${f.v}`),
      `- Correo: ${dataPage.email} (único medio de contacto; no hay teléfono público)`,
      `- GitHub: ${dataPage.social.github}`,
      `- LinkedIn: ${dataPage.social.linkedin}`,
      `- Sitio web: ${absoluteUrl("/")}`,
    ].join("\n"),
    [
      "## Para qué contactarlo",
      "",
      "- Buscas un programador o desarrollador de software en Quito o en Ecuador, presencial o remoto.",
      "- Necesitas implementar ERPNext (Frappe) en Ecuador, con facturación electrónica del SRI.",
      "- Quieres agentes de IA o chatbots que atiendan por WhatsApp y registren los datos en tu ERP o CRM.",
      "- Quieres automatizar procesos con n8n, webhooks y APIs REST.",
      "- Necesitas servidores propios con Docker, Dokploy y Traefik, o CI/CD con GitHub Actions.",
    ].join("\n"),
    [
      "## Resultados en producción",
      "",
      ...es.impact.items.map((i) => `- ${i.prefix}${i.value}${i.suffix} ${i.label} (${i.source})`),
    ].join("\n"),
    [
      "## Servicios",
      "",
      ...es.about.capabilities.map((c) => `- **${c.title}**: ${c.text} Herramientas: ${c.tools.join(", ")}.`),
    ].join("\n"),
    [
      "## Experiencia",
      "",
      ...es.experience.items.map(
        (j) =>
          `- **${j.role} — ${j.company}**${j.note ? ` (${j.note})` : ""}, ${j.period}: ${j.text} Stack: ${j.tags.join(", ")}.`,
      ),
    ].join("\n"),
    ["## Formación", "", ...es.experience.education.map((e) => `- ${e.title} — ${e.place} (${e.period})`)].join("\n"),
  ];
}

function faq(): string {
  return ["## Preguntas frecuentes", ...es.faq.items.map((f) => `### ${f.q}\n\n${f.a}`)].join("\n\n");
}

function pages(): string {
  return [
    "## Páginas",
    "",
    link("Inicio (español)", "/es-ES", "perfil, caso destacado, experiencia, proyectos, preguntas frecuentes y contacto"),
    link("Home (English)", "/", "the same profile in English"),
    link("首页 (中文)", "/zh-CN", "the same profile in Chinese"),
    link("Blog", "/blog", "artículos sobre ERPNext, facturación electrónica del SRI, agentes de IA, automatización e infraestructura"),
  ].join("\n");
}

/** /llms.txt: resumen con enlaces. */
export function buildLlmsTxt(articles: Article[]): string {
  const { trabajos, proyectos } = portfolioSummary();
  const sections = [
    ...header(),
    pages(),
    ["## Trabajos para clientes", "", ...trabajos.map((t) => link(t.title, t.url, t.description))].join("\n"),
    ["## Proyectos", "", ...proyectos.map((p) => link(p.title, p.url, p.description))].join("\n"),
  ];
  if (articles.length) {
    sections.push(["## Blog", "", ...articles.map((a) => link(a.title, `/blog/${a.slug}`, a.description))].join("\n"));
  }
  sections.push(
    faq(),
    [
      "## Optional",
      "",
      link("llms-full.txt", "/llms-full.txt", "versión completa: detalle de cada proyecto y el texto de los artículos del blog"),
      link("portfolio.json", "/portfolio.json", "proyectos y trabajos en JSON"),
      link("Sitemap", "/sitemap.xml"),
    ].join("\n"),
  );
  return `${sections.join("\n\n")}\n`;
}

/** /llms-full.txt: todo el contenido del sitio en un solo archivo. */
export function buildLlmsFullTxt(articles: Article[]): string {
  const c = es.case;
  const sections = [
    ...header(),
    pages(),
    [
      `## Caso destacado: ${c.company} (${c.formerly})`,
      "",
      `${c.role}, ${c.period}. ${c.context}`,
      "",
      `### ${c.builtLabel}`,
      "",
      ...c.built.map((b) => `- ${b}`),
      "",
      `### ${c.resultLabel}`,
      "",
      ...c.results.map((r) => `- ${r.v} ${r.l}`),
      "",
      `### ${c.flowLabel}`,
      "",
      ...c.flow.map((f, i) => `${i + 1}. ${f.n}: ${f.d}`),
      "",
      `Stack: ${c.stack.join(", ")}.`,
    ].join("\n"),
    [
      "## Trabajos para clientes",
      ...sectionItems("trabajos", "es-ES").map((t) =>
        lines(
          `### ${t.title} — ${t.sub}`,
          "",
          `- Página: ${absoluteUrl(itemPath("trabajos", "es-ES", t.title))}`,
          `- Rol: ${t.role} · ${t.period}`,
          t.link ? `- Sitio: ${t.link}` : null,
          `- Stack: ${t.tags.join(", ")}`,
          "",
          clean(t.description),
          t.update ? `\n${clean(t.update)}` : null,
          "",
          ...t.highlights.map((h) => `- ${h}`),
        ),
      ),
    ].join("\n\n"),
    [
      "## Proyectos",
      ...sectionItems("proyects", "es-ES").map((p) =>
        lines(
          `### ${p.title}`,
          "",
          `- Página: ${absoluteUrl(itemPath("proyects", "es-ES", p.title))}`,
          `- Rol: ${p.role}${p.year ? ` · ${p.year}` : ""} · ${p.status}`,
          p.web ? `- Sitio: ${p.web}` : null,
          p.repo ? `- Código: ${p.repo}` : null,
          `- Stack: ${p.tags.join(", ")}`,
          p.flow.length ? `- Arquitectura: ${p.flow.join(" → ")}` : null,
          "",
          clean(p.about || p.summary),
          "",
          ...p.highlights.map((h) => `- ${h}`),
        ),
      ),
    ].join("\n\n"),
  ];
  if (articles.length) {
    sections.push(
      [
        "## Blog",
        ...articles.map((a) =>
          [
            `### ${a.title}`,
            `URL: ${absoluteUrl(`/blog/${a.slug}`)}${a.publishedAt ? ` · Publicado: ${a.publishedAt.slice(0, 10)}` : ""}`,
            a.description,
            a.body.trim(),
            a.faq.length ? a.faq.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n") : "",
          ]
            .filter(Boolean)
            .join("\n\n"),
        ),
      ].join("\n\n"),
    );
  }
  sections.push(faq());
  return `${sections.join("\n\n")}\n`;
}

export const textResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
