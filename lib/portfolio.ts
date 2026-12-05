import { slugify } from "../hooks/slugify";
import { LOCALES, MESSAGES, type Locale, localizePath } from "./i18n";

export type Section = "proyects" | "trabajos";
const BASE: Record<Section, string> = { proyects: "/proyecto", trabajos: "/trabajo" };

export interface Proyecto {
  title: string;
  about: string;
  tags: string[];
  img: string;
  web: string;
  repo?: string;
}
export interface Trabajo {
  title: string;
  sub: string;
  description: string;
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

/** Rutas (sin dominio) de una misma página en cada idioma. */
export type LocalePaths = Partial<Record<Locale, string>>;

/**
 * Los títulos (y por tanto los slugs) cambian según el idioma
 * ("Licoreria Spondylus" vs "Spondylus酒类专卖店"), así que cada elemento se
 * empareja entre idiomas por su imagen, o por el slug si no tiene imagen.
 */
export function pathsBySection(section: Section): LocalePaths[] {
  const groups = new Map<string, LocalePaths>();
  for (const locale of LOCALES) {
    for (const item of MESSAGES[locale][section] as { title: string; img?: string }[]) {
      const key = item.img || slugify(item.title);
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
      description: strip(p.about),
      tags: p.tags,
      img: p.img,
      link: p.web,
    })),
  };
}
