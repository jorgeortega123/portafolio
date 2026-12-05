import type { MetaDescriptor } from "react-router";
import { dataPage } from "@/context/dataPage";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n";
import type { LocalePaths } from "@/lib/portfolio";
import { absoluteUrl } from "@/lib/site";

const OG_LOCALE: Record<Locale, string> = {
  "en-US": "en_US",
  "es-ES": "es_ES",
  "zh-CN": "zh_CN",
};

export const DEFAULT_OG_IMAGE = "/og-image.png";

export interface SeoInput {
  title: string;
  description: string;
  /** Ruta de la página (sin dominio), ya con el prefijo de idioma. */
  path: string;
  locale: Locale;
  /** La misma página en otros idiomas (hreflang). */
  alternates?: LocalePaths;
  /** Ruta absoluta o relativa al sitio. Por defecto, la imagen OG general. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noindex?: boolean;
  /** Datos estructurados (uno o varios objetos JSON-LD). */
  jsonLd?: object[];
  /** Etiquetas extra (article:published_time, etc.). */
  extra?: MetaDescriptor[];
}

const stripHtml = (text: string) => text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

/** Google corta la meta description en ~160 caracteres: se recorta en un espacio. */
export function clampDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, "")}…`;
}

/** Título, descripción, canonical, hreflang, Open Graph, Twitter y JSON-LD. */
export function seoMeta(input: SeoInput): MetaDescriptor[] {
  const {
    title,
    path,
    locale,
    alternates,
    image = DEFAULT_OG_IMAGE,
    type = "website",
    noindex,
    jsonLd = [],
    extra = [],
  } = input;
  const description = clampDescription(stripHtml(input.description));
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  const meta: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
  ];

  if (noindex) {
    meta.push({ name: "robots", content: "noindex, follow" });
  }
  meta.push({ tagName: "link", rel: "canonical", href: url });

  const alt = alternates ?? {};
  const altLocales = Object.keys(alt) as Locale[];
  if (altLocales.length > 1) {
    for (const loc of altLocales) {
      meta.push({ tagName: "link", rel: "alternate", hrefLang: loc, href: absoluteUrl(alt[loc]!) });
    }
    const def = alt[DEFAULT_LOCALE];
    if (def) meta.push({ tagName: "link", rel: "alternate", hrefLang: "x-default", href: absoluteUrl(def) });
  }

  meta.push(
    { property: "og:type", content: type },
    { property: "og:site_name", content: dataPage.nombre },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: imageUrl },
    { property: "og:image:alt", content: input.imageAlt ?? title },
    { property: "og:locale", content: OG_LOCALE[locale] },
  );
  if (image === DEFAULT_OG_IMAGE) {
    meta.push(
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
    );
  }
  for (const loc of altLocales.filter((l) => l !== locale)) {
    meta.push({ property: "og:locale:alternate", content: OG_LOCALE[loc] });
  }
  meta.push(
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
    ...extra,
  );
  for (const data of jsonLd) {
    meta.push({ "script:ld+json": data });
  }
  return meta;
}

/** Datos estructurados de la persona (se reutilizan en el blog como autor). */
export const personJsonLd = () => ({
  "@type": "Person",
  "@id": `${absoluteUrl("/")}#jorge`,
  name: dataPage.nombre,
  url: absoluteUrl("/"),
  email: `mailto:${dataPage.email}`,
  jobTitle: "AI & Automation Developer",
  address: { "@type": "PostalAddress", addressLocality: "Quito", addressCountry: "EC" },
  sameAs: [dataPage.social.github, dataPage.social.linkedin],
});

/** Datos estructurados de un proyecto o trabajo del portafolio. */
export function portfolioItemJsonLd(item: {
  name: string;
  description: string;
  path: string;
  image: string;
  locale: Locale;
  tags: string[];
}) {
  const url = absoluteUrl(item.path);
  const home = absoluteUrl(localizePath("/", item.locale));
  return [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      "@id": `${url}#work`,
      name: item.name,
      description: stripHtml(item.description),
      url,
      image: absoluteUrl(item.image),
      inLanguage: item.locale,
      keywords: item.tags.join(", "),
      creator: { "@id": `${absoluteUrl("/")}#jorge` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: dataPage.nombre, item: home },
        { "@type": "ListItem", position: 2, name: item.name, item: url },
      ],
    },
  ];
}
