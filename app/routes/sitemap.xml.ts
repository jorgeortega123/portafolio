import { DEFAULT_LOCALE, HTML_LANG, LOCALES, localizePath } from "@/lib/i18n";
import { type LocalePaths, pathsBySection } from "@/lib/portfolio";
import { absoluteUrl } from "@/lib/site";

/** Sitemap del portafolio con hreflang (el blog tiene el suyo: /sitemap-blog.xml). */
function buildSitemap(): string {
  const pages: LocalePaths[] = [
    Object.fromEntries(LOCALES.map((locale) => [locale, localizePath("/", locale)])),
    ...pathsBySection("proyects"),
    ...pathsBySection("trabajos"),
  ];

  const entries = pages.map((paths) => {
    const available = LOCALES.filter((locale) => paths[locale]);
    const links = available.map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[locale]}" href="${absoluteUrl(paths[locale]!)}"/>`,
    );
    const defaultPath = paths[DEFAULT_LOCALE];
    if (defaultPath) {
      links.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(defaultPath)}"/>`,
      );
    }
    return available
      .map((locale) => `  <url>\n    <loc>${absoluteUrl(paths[locale]!)}</loc>\n${links.join("\n")}\n  </url>`)
      .join("\n");
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

export function loader() {
  return new Response(buildSitemap(), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
