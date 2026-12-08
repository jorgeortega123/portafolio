import type { MetaDescriptor } from "react-router";
import { dataPage } from "@/context/dataPage";
import { BLOG_LOCALE, DEFAULT_LOCALE, HTML_LANG, localizePath, MESSAGES, type Locale } from "@/lib/i18n";
import type { LocalePaths } from "@/lib/portfolio";
import { absoluteUrl } from "@/lib/site";

/** og:locale (Facebook no acepta es_EC: es_LA es el español de Latinoamérica). */
const OG_LOCALE: Record<Locale, string> = {
  "en-US": "en_US",
  "es-ES": "es_LA",
  "zh-CN": "zh_CN",
};

export const DEFAULT_OG_IMAGE = "/og-image.png";

const PERSON_ID = `${absoluteUrl("/")}#jorge`;
const WEBSITE_ID = `${absoluteUrl("/")}#website`;

/** Quito: las mismas coordenadas que se muestran en la portada y en el contacto. */
const ECUADOR = { "@type": "Country", name: "Ecuador" };
const QUITO = { "@type": "City", name: "Quito", containedInPlace: ECUADOR };
const ADDRESS = { "@type": "PostalAddress", addressLocality: "Quito", addressRegion: "Pichincha", addressCountry: "EC" };
const GEO = { "@type": "GeoCoordinates", latitude: -0.2167, longitude: -78.5167 };

/** Temas que domina (JSON-LD knowsAbout): las búsquedas por las que debe aparecer. */
const KNOWS_ABOUT = [
  "Desarrollo de software",
  "Desarrollo de software a medida",
  "ERPNext",
  "Frappe Framework",
  "Facturación electrónica SRI",
  "XAdES-BES",
  "Agentes de IA",
  "Chatbots de WhatsApp",
  "WhatsApp Business API",
  "LangGraph",
  "LangChain",
  "FastAPI",
  "Model Context Protocol (MCP)",
  "n8n",
  "Automatización de procesos",
  "Python",
  "TypeScript",
  "JavaScript",
  "React",
  "React Router",
  "Next.js",
  "Node.js",
  "Hono",
  "PostgreSQL",
  "MongoDB",
  "Docker",
  "GitHub Actions",
  "CI/CD",
  "Dokploy",
  "Traefik",
  "Linux",
  "Cloudflare Workers",
];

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
  type?: "website" | "article" | "profile";
  noindex?: boolean;
  /** Palabras clave (Google las ignora; Bing, Yandex y Baidu las leen). */
  keywords?: string;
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

/** "Jandrea" -> "Jandrea | Jorge Ortega, programador en Quito" (cada título lleva la palabra clave). */
export const pageTitle = (title: string, locale: Locale) => `${title} | ${MESSAGES[locale].meta.titleSuffix}`;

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
    keywords,
    jsonLd = [],
    extra = [],
  } = input;
  const description = clampDescription(stripHtml(input.description));
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  const meta: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { name: "author", content: dataPage.nombre },
    {
      name: "robots",
      content: noindex
        ? "noindex, follow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
  ];
  if (keywords) meta.push({ name: "keywords", content: keywords });
  meta.push({ tagName: "link", rel: "canonical", href: url });

  const alt = alternates ?? {};
  const altLocales = Object.keys(alt) as Locale[];
  if (altLocales.length > 1) {
    for (const loc of altLocales) {
      meta.push({ tagName: "link", rel: "alternate", hrefLang: HTML_LANG[loc], href: absoluteUrl(alt[loc]!) });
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
  if (type === "profile") {
    meta.push(
      { property: "profile:first_name", content: "Jorge" },
      { property: "profile:last_name", content: "Ortega" },
    );
  }
  meta.push(
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:image:alt", content: input.imageAlt ?? title },
    ...extra,
  );
  for (const data of jsonLd) {
    meta.push({ "script:ld+json": data });
  }
  return meta;
}

/** Datos estructurados de la persona (se reutilizan en el blog como autor). */
export function personJsonLd(locale: Locale = BLOG_LOCALE) {
  const { jobTitle, personDescription } = MESSAGES[locale].meta;
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: dataPage.nombre,
    givenName: "Jorge",
    familyName: "Ortega",
    url: absoluteUrl("/"),
    email: `mailto:${dataPage.email}`,
    jobTitle,
    description: personDescription,
    address: ADDRESS,
    homeLocation: QUITO,
    nationality: ECUADOR,
    knowsLanguage: ["es", "en"],
    knowsAbout: KNOWS_ABOUT,
    hasOccupation: {
      "@type": "Occupation",
      name: jobTitle,
      occupationLocation: QUITO,
      skills: KNOWS_ABOUT.join(", "),
    },
    worksFor: { "@type": "Organization", name: "Llampukaq SAS", url: "https://llampukaq.com" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Instituto Superior Universitario ISMAC" },
      { "@type": "CollegeOrUniversity", name: "Universidad Central del Ecuador" },
    ],
    sameAs: [dataPage.social.github, dataPage.social.linkedin],
  };
}

/**
 * JSON-LD de la portada: el sitio, la página de perfil con la persona, el
 * servicio profesional en Quito (con lo que ofrece) y las preguntas frecuentes.
 */
export function homeJsonLd(locale: Locale): object[] {
  const { meta, about, faq } = MESSAGES[locale];
  const pageUrl = absoluteUrl(localizePath("/", locale));
  const lang = HTML_LANG[locale];
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: absoluteUrl("/"),
      name: dataPage.nombre,
      alternateName: "jorge.it.com",
      description: meta.homeDescription,
      inLanguage: Object.values(HTML_LANG),
      publisher: { "@id": PERSON_ID },
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${pageUrl}#perfil`,
      url: pageUrl,
      name: meta.homeTitle,
      description: meta.homeDescription,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(DEFAULT_OG_IMAGE), width: 1200, height: 630 },
      mainEntity: personJsonLd(locale),
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${absoluteUrl("/")}#servicios`,
      name: meta.serviceName,
      description: meta.personDescription,
      url: pageUrl,
      email: dataPage.email,
      image: absoluteUrl(DEFAULT_OG_IMAGE),
      address: ADDRESS,
      geo: GEO,
      areaServed: [QUITO, ECUADOR],
      founder: { "@id": PERSON_ID },
      knowsAbout: KNOWS_ABOUT,
      sameAs: [dataPage.social.github, dataPage.social.linkedin],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: about.capLabel,
        itemListElement: about.capabilities.map((c) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: c.title,
            description: c.text,
            areaServed: [QUITO, ECUADOR],
            provider: { "@id": PERSON_ID },
          },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      inLanguage: lang,
      mainEntity: faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}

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
      inLanguage: HTML_LANG[item.locale],
      keywords: item.tags.join(", "),
      // En estas páginas no hay un nodo Person completo: la referencia lleva nombre y URL.
      creator: { "@type": "Person", "@id": PERSON_ID, name: dataPage.nombre, url: absoluteUrl("/") },
      locationCreated: QUITO,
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
