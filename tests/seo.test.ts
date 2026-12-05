import { describe, expect, it } from "vitest";
import { clampDescription, seoMeta } from "../lib/seo";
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
    expect(langs).toEqual(expect.arrayContaining(["en-US", "es-ES", "zh-CN", "x-default"]));
    expect(find(meta, (m) => m.property === "og:locale")?.content).toBe("es_ES");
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
