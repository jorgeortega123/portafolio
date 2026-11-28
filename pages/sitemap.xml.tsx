import type { GetServerSideProps } from "next";
import { slugify } from "@/hooks/slugify";
import { dataPage } from "@/context/dataPage";
import en from "@/messages/en-US.json";
import es from "@/messages/es-ES.json";
import zh from "@/messages/zh-CN.json";

const MESSAGES = { "en-US": en, "es-ES": es, "zh-CN": zh };
type Locale = keyof typeof MESSAGES;
const LOCALES = Object.keys(MESSAGES) as Locale[];
const DEFAULT_LOCALE: Locale = "en-US";

type Item = { title: string; img?: string };
/** Rutas de una misma página en cada idioma: { "es-ES": "/trabajo/jandrea", ... } */
type Paths = Partial<Record<Locale, string>>;

/** URL absoluta de una ruta en un idioma (el idioma por defecto no lleva prefijo). */
const urlFor = (path: string, locale: string) => {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  const suffix = path === "/" ? "" : path;
  return `${dataPage.siteUrl}${prefix + suffix || "/"}`;
};

/**
 * Los títulos (y por tanto los slugs) pueden cambiar según el idioma
 * ("Licoreria Spondylus" vs "Spondylus酒类专卖店"), así que cada elemento se
 * empareja entre idiomas por su imagen, o por el slug si no tiene imagen.
 */
function pathsBySection(section: "proyects" | "trabajos", base: string): Paths[] {
  const groups = new Map<string, Paths>();
  for (const locale of LOCALES) {
    for (const item of MESSAGES[locale][section] as Item[]) {
      const key = item.img || slugify(item.title);
      groups.set(key, { ...groups.get(key), [locale]: `${base}/${slugify(item.title)}` });
    }
  }
  return Array.from(groups.values());
}

function buildSitemap(): string {
  const pages: Paths[] = [
    Object.fromEntries(LOCALES.map((locale) => [locale, "/"])),
    ...pathsBySection("proyects", "/proyecto"),
    ...pathsBySection("trabajos", "/trabajo"),
  ];

  const entries = pages.map((paths) => {
    const available = LOCALES.filter((locale) => paths[locale]);
    const links = available.map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${locale}" href="${urlFor(paths[locale]!, locale)}"/>`,
    );
    const defaultPath = paths[DEFAULT_LOCALE];
    if (defaultPath) {
      links.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(defaultPath, DEFAULT_LOCALE)}"/>`,
      );
    }
    return available
      .map(
        (locale) =>
          `  <url>\n    <loc>${urlFor(paths[locale]!, locale)}</loc>\n${links.join("\n")}\n  </url>`,
      )
      .join("\n");
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.write(buildSitemap());
  res.end();
  return { props: {} };
};

export default function Sitemap() {
  return null;
}
