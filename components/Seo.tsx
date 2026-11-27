import Head from "next/head";
import { useRouter } from "next/router";
import { dataPage } from "@/context/dataPage";

const OG_LOCALE: Record<string, string> = {
  "en-US": "en_US",
  "es-ES": "es_ES",
  "zh-CN": "zh_CN",
};

export const DEFAULT_OG_IMAGE = "/og-image.png";

interface SeoProps {
  title: string;
  description: string;
  /** Ruta absoluta o relativa al sitio. Por defecto, la imagen OG general. */
  image?: string;
  type?: "website" | "article";
}

/** Título, descripción, canonical, hreflang y etiquetas Open Graph / Twitter. */
export default function Seo({
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  type = "website",
}: SeoProps) {
  const { locale, defaultLocale, locales = [], asPath } = useRouter();
  const path = asPath.split(/[?#]/)[0];

  const urlFor = (loc?: string) => {
    const prefix = loc && loc !== defaultLocale ? `/${loc}` : "";
    const suffix = path === "/" ? "" : path;
    return `${dataPage.siteUrl}${prefix + suffix || "/"}`;
  };
  const url = urlFor(locale);
  const imageUrl = image.startsWith("http") ? image : `${dataPage.siteUrl}${image}`;
  const isDefaultImage = image === DEFAULT_OG_IMAGE;
  const text = description.replace(/<[^>]*>/g, "");

  return (
    <Head>
      <title>{title}</title>
      <meta key="description" name="description" content={text} />
      <link key="canonical" rel="canonical" href={url} />
      {locales.map((loc) => (
        <link key={`alt-${loc}`} rel="alternate" hrefLang={loc} href={urlFor(loc)} />
      ))}
      <link key="alt-default" rel="alternate" hrefLang="x-default" href={urlFor(defaultLocale)} />

      <meta key="og:type" property="og:type" content={type} />
      <meta key="og:site_name" property="og:site_name" content={dataPage.nombre} />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={text} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={imageUrl} />
      {isDefaultImage && <meta key="og:image:width" property="og:image:width" content="1200" />}
      {isDefaultImage && <meta key="og:image:height" property="og:image:height" content="630" />}
      <meta key="og:image:alt" property="og:image:alt" content={title} />
      <meta key="og:locale" property="og:locale" content={OG_LOCALE[locale ?? ""] ?? "en_US"} />
      {locales
        .filter((loc) => loc !== locale)
        .map((loc) => (
          <meta
            key={`og:locale:alternate-${loc}`}
            property="og:locale:alternate"
            content={OG_LOCALE[loc] ?? loc}
          />
        ))}

      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={title} />
      <meta key="twitter:description" name="twitter:description" content={text} />
      <meta key="twitter:image" name="twitter:image" content={imageUrl} />
    </Head>
  );
}
