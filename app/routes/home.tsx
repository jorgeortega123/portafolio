import type { LinksFunction, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import Hero, { DEFAULT_BACKGROUND } from "@/components/home/Hero";
import Impact from "@/components/home/Impact";
import About from "@/components/home/About";
import CaseStudy from "@/components/home/CaseStudy";
import Experience from "@/components/home/Experience";
import Projects from "@/components/home/Projects";
import BlogSection from "@/components/home/BlogSection";
import Faq from "@/components/home/Faq";
import Contact from "@/components/home/Contact";
import { fetchPublishedArticles } from "@/lib/blog/api.server";
import type { ArticleCard } from "@/lib/blog/types";
import { LOCALES, localeForPath, localizePath, MESSAGES } from "@/lib/i18n";
import { homeJsonLd, seoMeta } from "@/lib/seo";

/** Se ejecuta en el build: los últimos artículos publicados del blog. */
export async function loader() {
  const articles = await fetchPublishedArticles();
  const cards: ArticleCard[] = articles.slice(0, 4).map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    coverImage: a.coverImage,
    coverAlt: a.coverAlt,
    readingMinutes: a.readingMinutes,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
  }));
  return { articles: cards };
}

/** El fondo del hero es la imagen más grande de la portada (LCP): se pide antes que el JS. */
export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://images.llampukaq.com" },
  { rel: "preload", as: "image", href: DEFAULT_BACKGROUND },
];

export const meta: MetaFunction = ({ location }) => {
  const locale = localeForPath(location.pathname);
  const { homeTitle, homeDescription, keywords } = MESSAGES[locale].meta;
  return seoMeta({
    title: homeTitle,
    description: homeDescription,
    path: localizePath("/", locale),
    locale,
    type: "profile",
    keywords,
    alternates: Object.fromEntries(LOCALES.map((l) => [l, localizePath("/", l)])),
    jsonLd: homeJsonLd(locale),
  });
};

export default function Home() {
  const { articles } = useLoaderData<typeof loader>();
  return (
    <>
      <Hero />
      <Impact />
      <About />
      <CaseStudy />
      <Experience />
      <Projects />
      <BlogSection articles={articles} />
      <Faq />
      <Contact />
    </>
  );
}
