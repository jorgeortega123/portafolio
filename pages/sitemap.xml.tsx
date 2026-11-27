import type { GetServerSideProps } from "next";
import { slugify } from "@/hooks/slugify";
import { dataPage } from "@/context/dataPage";
import en from "@/messages/en-US.json";

const LOCALES = ["en-US", "es-ES", "zh-CN"];
const DEFAULT_LOCALE = "en-US";

/** URL absoluta de una ruta en un idioma (el idioma por defecto no lleva prefijo). */
const urlFor = (path: string, locale: string) => {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  const suffix = path === "/" ? "" : path;
  return `${dataPage.siteUrl}${prefix + suffix || "/"}`;
};

function buildSitemap(): string {
  // Los títulos (y por tanto los slugs) son iguales en los tres idiomas.
  const paths = [
    "/",
    ...en.proyects.map((p) => `/proyecto/${slugify(p.title)}`),
    ...en.trabajos.map((t) => `/trabajo/${slugify(t.title)}`),
  ];

  const entries = paths.map((path) => {
    const alternates = LOCALES.map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${locale}" href="${urlFor(path, locale)}"/>`,
    ).join("\n");
    return LOCALES.map(
      (locale) =>
        `  <url>\n    <loc>${urlFor(path, locale)}</loc>\n${alternates}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(path, DEFAULT_LOCALE)}"/>\n  </url>`,
    ).join("\n");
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
