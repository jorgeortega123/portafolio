import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { data as response, useLoaderData } from "react-router";
import ArticleView from "@/components/blog/ArticleView";
import BlogHeader, { BlogPage } from "@/components/blog/BlogHeader";
import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { articleJsonLd } from "@/lib/blog/jsonld";
import type { ArticleCard } from "@/lib/blog/types";
import { seoMeta } from "@/lib/seo";

export async function loader({ params }: LoaderFunctionArgs) {
  const all = await fetchPublishedArticles();
  const article = all.find((a) => a.slug === params.slug);
  if (!article) throw response(null, { status: 404 });
  const others: ArticleCard[] = all
    .filter((a) => a.slug !== article.slug)
    .map(({ slug, title, excerpt, category, coverImage, coverAlt, readingMinutes, publishedAt, updatedAt }) => ({
      slug,
      title,
      excerpt,
      category,
      coverImage,
      coverAlt,
      readingMinutes,
      publishedAt,
      updatedAt,
    }));
  // Las notas internas para el dueño no salen en la web.
  const { notes: _notes, ...publicArticle } = article;
  return { article: publicArticle, others };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  if (!data) return [{ title: "404 | Jorge Ortega" }, { name: "robots", content: "noindex" }];
  const { article } = data;
  return seoMeta({
    title: `${article.seoTitle || article.title} | Jorge Ortega`,
    description: article.description,
    path: `/blog/${article.slug}`,
    locale: "es-ES",
    image: article.coverImage,
    imageAlt: article.coverAlt,
    type: "article",
    keywords: [article.keyword, ...article.keywords].filter(Boolean).join(", "),
    jsonLd: articleJsonLd(article),
    extra: [
      ...(article.publishedAt ? [{ property: "article:published_time", content: article.publishedAt }] : []),
      { property: "article:modified_time", content: article.updatedAt },
      { property: "article:author", content: "Jorge Ortega" },
      ...(article.category ? [{ property: "article:section", content: article.category }] : []),
      ...[article.keyword, ...article.keywords].filter(Boolean).map((k) => ({ property: "article:tag", content: k })),
    ],
  });
};

export default function BlogPost() {
  const { article, others } = useLoaderData<typeof loader>();
  return (
    <BlogPage>
      <BlogHeader />
      <ArticleView article={article} others={others} />
    </BlogPage>
  );
}
