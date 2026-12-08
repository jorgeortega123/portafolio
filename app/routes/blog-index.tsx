import type { MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import ArticleCard from "@/components/blog/ArticleCard";
import BlogHeader, { BlogPage } from "@/components/blog/BlogHeader";
import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { blogJsonLd } from "@/lib/blog/jsonld";
import type { ArticleCard as Card } from "@/lib/blog/types";
import { seoMeta } from "@/lib/seo";

export async function loader() {
  const articles = await fetchPublishedArticles();
  const cards: (Card & { description: string })[] = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    description: a.description,
    category: a.category,
    coverImage: a.coverImage,
    coverAlt: a.coverAlt,
    readingMinutes: a.readingMinutes,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
  }));
  return { articles: cards };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  const articles = data?.articles ?? [];
  return seoMeta({
    title: "Blog de programación, ERPNext e IA desde Quito | Jorge Ortega",
    description:
      "Artículos prácticos de un programador en Quito, Ecuador: ERPNext y facturación electrónica del SRI, agentes de IA en WhatsApp, n8n, Docker y GitHub Actions.",
    keywords:
      "blog programación Ecuador, ERPNext Ecuador, facturación electrónica SRI, agentes de IA, automatización n8n, desarrollo de software Quito, GitHub Actions",
    path: "/blog",
    locale: "es-ES",
    // Mientras no haya artículos, la página no se indexa.
    noindex: articles.length === 0,
    jsonLd: articles.length ? blogJsonLd(articles) : [],
  });
};

export default function BlogIndex() {
  const { articles } = useLoaderData<typeof loader>();
  return (
    <BlogPage>
      <BlogHeader />
      <section className="pb-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <header className="max-w-3xl pt-16">
            <p className="eyebrow text-signal-600">Blog</p>
            <h1 className="display mt-5 text-balance text-[clamp(2.6rem,6vw,5rem)]">
              Notas desde <em>producción</em>: IA, automatización y sistemas
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink/65">
              Lo que aprendo poniendo en producción agentes de IA, ERPNext, integraciones y servidores propios, contado
              con ejemplos reales de mis proyectos.
            </p>
          </header>

          {articles.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a, i) => (
                <ArticleCard key={a.slug} article={a} priority={i < 3} />
              ))}
            </div>
          ) : (
            <p className="mt-12 rounded-[1.2rem] border border-dashed border-ink/20 p-10 text-center text-ink/55">
              Pronto publicaré los primeros artículos.
            </p>
          )}
        </div>
      </section>
    </BlogPage>
  );
}
