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
    title: "Blog de automatización e IA | Jorge Ortega",
    description:
      "Artículos prácticos sobre agentes de IA en WhatsApp, ERPNext y facturación electrónica del SRI, n8n e infraestructura propia, escritos desde Quito.",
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
      <section className="bg-white pb-24">
        <div className="mx-auto max-w-[1200px] px-6 md:px-12">
          <header className="max-w-3xl pt-14">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-400">Blog</p>
            <h1 className="mt-3 text-pretty text-[2.25rem] font-bold leading-tight tracking-tight text-gray-900 lg:text-[3rem]">
              Automatización, IA y sistemas para empresas
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-gray-600">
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
            <p className="mt-12 rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
              Pronto publicaré los primeros artículos.
            </p>
          )}
        </div>
      </section>
    </BlogPage>
  );
}
