import type { MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import Hero from "@/components/home/Hero";
import Impact from "@/components/home/Impact";
import About from "@/components/home/About";
import CaseStudy from "@/components/home/CaseStudy";
import Experience from "@/components/home/Experience";
import Projects from "@/components/home/Projects";
import BlogSection from "@/components/home/BlogSection";
import Contact from "@/components/home/Contact";
import { dataPage } from "@/context/dataPage";
import { fetchPublishedArticles } from "@/lib/blog/api.server";
import type { ArticleCard } from "@/lib/blog/types";
import { LOCALES, localeForPath, localizePath, MESSAGES } from "@/lib/i18n";
import { personJsonLd, seoMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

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

export const meta: MetaFunction = ({ location }) => {
  const locale = localeForPath(location.pathname);
  const { homeTitle, homeDescription } = MESSAGES[locale].meta;
  return seoMeta({
    title: homeTitle,
    description: homeDescription,
    path: localizePath("/", locale),
    locale,
    alternates: Object.fromEntries(LOCALES.map((l) => [l, localizePath("/", l)])),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: dataPage.nombre,
        url: absoluteUrl("/"),
        inLanguage: locale,
      },
      { "@context": "https://schema.org", ...personJsonLd() },
    ],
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
      <Contact />
    </>
  );
}
