import { Link } from "react-router";
import type { ArticleCard as Card } from "@/lib/blog/types";
import BlogImage from "./BlogImage";
import { formatDate } from "./format";

export default function ArticleCard({ article, priority }: { article: Card; priority?: boolean }) {
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
    >
      <div className="aspect-[16/10] overflow-hidden bg-gray-100">
        <BlogImage
          src={article.coverImage}
          alt={article.coverAlt}
          priority={priority}
          sizes="(min-width: 1024px) 380px, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-primary-400">
          {article.category ? `${article.category} · ` : ""}
          {article.readingMinutes} min de lectura
        </span>
        <h2 className="text-lg font-bold leading-snug text-gray-900 group-hover:text-primary-600">{article.title}</h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">{article.excerpt}</p>
        {article.publishedAt && (
          <time dateTime={article.publishedAt} className="mt-auto pt-2 text-xs text-gray-400">
            {formatDate(article.publishedAt)}
          </time>
        )}
      </div>
    </Link>
  );
}
