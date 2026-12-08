import { describe, expect, it } from "vitest";
import { clampDescription, homeJsonLd, seoMeta } from "../lib/seo";
import { buildLlmsFullTxt, buildLlmsTxt } from "../lib/llms";
import { MESSAGES } from "../lib/i18n";
import { articleJsonLd } from "../lib/blog/jsonld";
import { alternatesFor, portfolioPaths, portfolioSummary } from "../lib/portfolio";
import type { Article } from "../lib/blog/types";

const find = (meta: ReturnType<typeof seoMeta>, pred: (m: Record<string, unknown>) => boolean) =>
  meta.find((m) => pred(m as Record<string, unknown>)) as Record<string, unknown> | undefined;

describe("SEO", () => {
  it("meta de una página localizada: canonical, hreflang y x-default", () => {
    const meta = seoMeta({
      title: "Jandrea",
      description: "Caso",
      path: "/es-ES/trabajo/jandrea",
      locale: "es-ES",
      alternates: alternatesFor("trabajos", "es-ES", "jandrea"),
    });
    expect(find(meta, (m) => m.rel === "canonical")?.href).toBe("https://www.jorge.it.com/es-ES/trabajo/jandrea");
    const langs = meta.filter((m) => (m as Record<string, unknown>).rel === "alternate").map((m) => (m as Record<string, string>).hrefLang);
    // Las URLs son /es-ES, pero el hreflang es "es": el español del sitio es para Ecuador y Latinoamérica.
    expect(langs).toEqual(expect.arrayContaining(["en", "es", "zh-CN", "x-default"]));
    expect(langs).not.toContain("es-ES");
    expect(find(meta, (m) => m.property === "og:locale")?.content).toBe("es_LA");
    expect(find(meta, (m) => m.name === "robots")?.content).toMatch(/^index, follow/);
  });

  it("portada en español: palabras clave en título, descripción y JSON-LD", () => {
    const { homeTitle, homeDescription } = MESSAGES["es-ES"].meta;
    expect(homeTitle).toMatch(/Programador en Quito, Ecuador/);
    expect(homeDescription.length).toBeLessThanOrEqual(160);
    expect(homeDescription).toMatch(/ERPNext/);
    const types = homeJsonLd("es-ES").map((d) => (d as Record<string, unknown>)["@type"]);
    expect(types).toEqual(["WebSite", "ProfilePage", "ProfessionalService", "FAQPage"]);
    const faq = homeJsonLd("es-ES")[3] as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(MESSAGES["es-ES"].faq.items.length);
  });

  it("los tres idiomas tienen los mismos bloques de meta y FAQ", () => {
    for (const locale of ["en-US", "zh-CN"] as const) {
      expect(Object.keys(MESSAGES[locale].meta).sort()).toEqual(Object.keys(MESSAGES["es-ES"].meta).sort());
      expect(MESSAGES[locale].faq.items).toHaveLength(MESSAGES["es-ES"].faq.items.length);
    }
  });

  it("llms.txt y llms-full.txt: formato llmstxt.org, sin teléfono", () => {
    const txt = buildLlmsTxt([]);
    expect(txt.startsWith("# Jorge Ortega")).toBe(true);
    expect(txt).toMatch(/\n> .+contacto@jorge\.it\.com/);
    expect(txt).toMatch(/GitHub Actions/);
    expect(txt).toMatch(/## Optional\n/);
    const full = buildLlmsFullTxt([]);
    expect(full).toMatch(/### Velozchat/);
    expect(full).not.toMatch(/undefined|null/);
    expect(`${txt}${full}`).not.toMatch(/\+593|whatsapp\.com|wa\.me/i);
  });

  it("recorta la meta description a 160 en un espacio", () => {
    const long = "Aplicación web que permite la compra de bebidas. ".repeat(6);
    const out = clampDescription(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
    expect(clampDescription("Corta.")).toBe("Corta.");
  });

  it("noindex cuando se pide", () => {
    const meta = seoMeta({ title: "x", description: "y", path: "/admin", locale: "es-ES", noindex: true });
    expect(find(meta, (m) => m.name === "robots")?.content).toMatch(/noindex/);
  });

  it("rutas del portafolio: las mismas que tenía Next.js", () => {
    const paths = portfolioPaths();
    expect(paths).toEqual(expect.arrayContaining(["/", "/es-ES", "/zh-CN", "/trabajo/jandrea", "/es-ES/trabajo/jandrea"]));
    expect(new Set(paths).size).toBe(paths.length);
    expect(portfolioSummary().trabajos.some((t) => t.slug === "jandrea" && t.url === "/es-ES/trabajo/jandrea")).toBe(true);
  });

  it("JSON-LD del artículo: BlogPosting, migas y FAQ", () => {
    const article = {
      slug: "x",
      title: "Título",
      seoTitle: "Título SEO",
      description: "Descripción",
      excerpt: "Entradilla",
      keyword: "k",
      keywords: ["a"],
      category: "Automatización",
      coverImage: "https://ai.jorge.it.com/blog-photos/file/blog/a.jpg",
      coverAlt: "Portada",
      summary: [],
      body: "",
      faq: [{ q: "¿Pregunta?", a: "Respuesta." }],
      projects: [],
      related: [],
      whatsappText: "",
      wordCount: 1000,
      readingMinutes: 5,
      publishedAt: "2026-12-05T00:00:00.000Z",
      updatedAt: "2026-12-05T00:00:00.000Z",
      photos: {},
    } as unknown as Article;
    const types = articleJsonLd(article).map((d) => (d as { "@type": string })["@type"]);
    expect(types).toEqual(["BlogPosting", "BreadcrumbList", "FAQPage"]);
  });
});
