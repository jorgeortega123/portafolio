import { analyzeBlocks, parseMarkdown } from "./markdown";
import type { Article } from "./types";
import { personJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

/** BlogPosting + BreadcrumbList + FAQPage del artículo. */
export function articleJsonLd(article: Article): object[] {
  const url = absoluteUrl(`/blog/${article.slug}`);
  const body = analyzeBlocks(parseMarkdown(article.body).blocks);
  const images = [article.coverImage, ...body.images.map((i) => i.src)]
    .filter((src, i, all) => all.indexOf(src) === i)
    .map(absoluteUrl);
  const author = personJsonLd();

  const data: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#articulo`,
      mainEntityOfPage: url,
      url,
      headline: article.title,
      description: article.description,
      image: images,
      datePublished: article.publishedAt ?? article.createdAt,
      dateModified: article.updatedAt,
      inLanguage: "es",
      wordCount: article.wordCount,
      articleSection: article.category ?? undefined,
      keywords: [article.keyword, ...article.keywords].filter(Boolean).join(", "),
      author,
      publisher: author,
    },
    breadcrumb([
      { name: "Inicio", path: "/es-ES" },
      { name: "Blog", path: "/blog" },
      { name: article.title, path: `/blog/${article.slug}` },
    ]),
  ];
  if (article.faq.length) {
    data.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`]/g, "") },
      })),
    });
  }
  return data;
}

export function blogJsonLd(articles: Pick<Article, "slug" | "title" | "publishedAt">[]): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": `${absoluteUrl("/blog")}#blog`,
      url: absoluteUrl("/blog"),
      name: "Blog de Jorge Ortega",
      inLanguage: "es",
      author: personJsonLd(),
      blogPost: articles.map((a) => ({
        "@type": "BlogPosting",
        headline: a.title,
        url: absoluteUrl(`/blog/${a.slug}`),
        datePublished: a.publishedAt ?? undefined,
      })),
    },
    breadcrumb([
      { name: "Inicio", path: "/es-ES" },
      { name: "Blog", path: "/blog" },
    ]),
  ];
}
