import { slugify } from "../hooks/slugify";
import { LOCALES, MESSAGES, type Locale, localizePath } from "./i18n";

export type Section = "proyects" | "trabajos";
const BASE: Record<Section, string> = { proyects: "/proyecto", trabajos: "/trabajo" };

export type ProjectKind = "featured" | "product" | "tool" | "early";
export type ProjectVisual = "pipeline" | "xml" | "mcp" | "terminal" | "image";

export interface Proyecto {
  /** Clave estable entre idiomas (el título y el slug cambian según el idioma). */
  id: string;
  kind: ProjectKind;
  visual: ProjectVisual;
  title: string;
  summary: string;
  /** HTML corto con <span class="text-bold">. */
  about: string;
  status: string;
  year: string;
  role: string;
  highlights: string[];
  /** Pasos de la arquitectura, en orden. */
  flow: string[];
  tags: string[];
  /** Captura o portada; vacío si el proyecto se ilustra con un `visual` propio. */
  img: string;
  web: string;
  repo: string;
}
export interface Trabajo {
  id: string;
  title: string;
  role: string;
  period: string;
  sub: string;
  description: string;
  highlights: string[];
  tags: string[];
  link: string;
  img: string;
  update?: string;
}

export function sectionItems(section: "proyects", locale: Locale): Proyecto[];
export function sectionItems(section: "trabajos", locale: Locale): Trabajo[];
export function sectionItems(section: Section, locale: Locale) {
  return (MESSAGES[locale][section] ?? []) as unknown[];
}

export function findItem(section: "proyects", locale: Locale, slug: string): Proyecto | undefined;
export function findItem(section: "trabajos", locale: Locale, slug: string): Trabajo | undefined;
export function findItem(section: Section, locale: Locale, slug: string) {
  return (MESSAGES[locale][section] as { title: string }[]).find((i) => slugify(i.title) === slug);
}

/** Ruta (con idioma) de la ficha de un proyecto o trabajo. */
export function itemPath(section: Section, locale: Locale, title: string): string {
  return localizePath(`${BASE[section]}/${slugify(title)}`, locale);
}

/** Rutas (sin dominio) de una misma página en cada idioma. */
export type LocalePaths = Partial<Record<Locale, string>>;

/**
 * Los títulos (y por tanto los slugs) cambian según el idioma
 * ("Licoreria Spondylus" vs "Spondylus酒类专卖店"), así que cada elemento se
 * empareja entre idiomas por su `id`.
 */
export function pathsBySection(section: Section): LocalePaths[] {
  const groups = new Map<string, LocalePaths>();
  for (const locale of LOCALES) {
    for (const item of MESSAGES[locale][section] as { id: string; title: string }[]) {
      const key = item.id;
      const path = localizePath(`${BASE[section]}/${slugify(item.title)}`, locale);
      groups.set(key, { ...groups.get(key), [locale]: path });
    }
  }
  return Array.from(groups.values());
}

/** Las versiones en otros idiomas de una ficha de proyecto o trabajo. */
export function alternatesFor(section: Section, locale: Locale, slug: string): LocalePaths {
  const own = localizePath(`${BASE[section]}/${slug}`, locale);
  return pathsBySection(section).find((p) => p[locale] === own) ?? { [locale]: own };
}

/** Todas las rutas a pre-renderizar del portafolio (inicio + fichas, en cada idioma). */
export function portfolioPaths(): string[] {
  const home = LOCALES.map((l) => localizePath("/", l));
  const items = (["proyects", "trabajos"] as Section[]).flatMap((s) =>
    pathsBySection(s).flatMap((p) => Object.values(p) as string[]),
  );
  return [...home, ...items];
}

/** Resumen público del portafolio en español: lo usa el backend para validar enlaces del blog. */
export function portfolioSummary() {
  const strip = (html: string) => html.replace(/<[^>]*>/g, "");
  const locale: Locale = "es-ES";
  return {
    /** Todas las páginas del portafolio que existen (en todos los idiomas). */
    pages: portfolioPaths(),
    trabajos: sectionItems("trabajos", locale).map((t) => ({
      slug: slugify(t.title),
      url: localizePath(`/trabajo/${slugify(t.title)}`, locale),
      title: t.title,
      description: strip(`${t.sub}. ${t.description}`),
      tags: t.tags,
      img: t.img,
      link: t.link,
    })),
    proyectos: sectionItems("proyects", locale).map((p) => ({
      slug: slugify(p.title),
      url: localizePath(`/proyecto/${slugify(p.title)}`, locale),
      title: p.title,
      description: strip(p.summary || p.about),
      tags: p.tags,
      img: p.img,
      link: p.web || p.repo,
    })),
  };
}
