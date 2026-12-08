import en from "../messages/en-US.json";
import es from "../messages/es-ES.json";
import zh from "../messages/zh-CN.json";

/**
 * Idiomas del sitio. Igual que con el i18n de Next.js: el idioma por defecto
 * (en-US) no lleva prefijo y los demás viven bajo /es-ES y /zh-CN.
 */
export const LOCALES = ["en-US", "es-ES", "zh-CN"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en-US";

/** El blog y el panel solo existen en español y sin prefijo de idioma. */
export const BLOG_LOCALE: Locale = "es-ES";
const UNLOCALIZED = ["/blog", "/admin", "/sitemap", "/llms.txt", "/llms-full.txt", "/llm.txt", "/portfolio.json"];

/**
 * Código de idioma para <html lang>, hreflang y JSON-LD. Las URLs siguen siendo
 * /es-ES y /zh-CN, pero el español del sitio no es "de España": se declara "es"
 * para que Google lo muestre en Ecuador y el resto de Latinoamérica.
 */
export const HTML_LANG = { "en-US": "en", "es-ES": "es", "zh-CN": "zh-CN" } as const;

export const MESSAGES = { "en-US": en, "es-ES": es, "zh-CN": zh } as const;
export type Messages = typeof es;

export const isLocale = (value: string | undefined): value is Locale =>
  !!value && (LOCALES as readonly string[]).includes(value);

const isUnlocalized = (path: string) =>
  UNLOCALIZED.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`) || path.startsWith(`${p}.`));

/** "/es-ES/proyecto/x" -> { locale: "es-ES", path: "/proyecto/x" } */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first)) {
    return { locale: first, path: `/${rest.join("/")}` };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** Idioma con el que se pinta una URL (el blog y el panel siempre en español). */
export function localeForPath(pathname: string): Locale {
  const { locale, path } = splitLocale(pathname);
  if (locale === DEFAULT_LOCALE && isUnlocalized(path)) return BLOG_LOCALE;
  return locale;
}

/**
 * Añade el prefijo del idioma a una ruta interna, como hacía next/link.
 * "/#me" en es-ES -> "/es-ES#me"; "/proyecto/x" en zh-CN -> "/zh-CN/proyecto/x".
 */
export function localizePath(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (locale === DEFAULT_LOCALE || isUnlocalized(href)) return href;
  if (splitLocale(href).locale !== DEFAULT_LOCALE) return href; // ya trae idioma
  if (href === "/") return `/${locale}`;
  if (href.startsWith("/#") || href.startsWith("/?")) return `/${locale}${href.slice(1)}`;
  return `/${locale}${href}`;
}

/** La misma página en otro idioma (las páginas sin idioma llevan al inicio de ese idioma). */
export function switchLocalePath(pathname: string, target: Locale): string {
  const { path } = splitLocale(pathname);
  if (isUnlocalized(path)) return localizePath("/", target);
  return localizePath(path, target);
}
