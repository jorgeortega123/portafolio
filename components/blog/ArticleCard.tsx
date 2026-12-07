import { Link } from "react-router";
import type { ArticleCard as Card } from "@/lib/blog/types";
import BlogImage from "./BlogImage";
import { formatDate } from "./format";

export default function ArticleCard({ article, priority }: { article: Card; priority?: boolean }) {
  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-[1.2rem] border border-ink/10 bg-paper-50 transition-all duration-500 hover:-translate-y-1 hover:border-ink/25"
    >
      <div className="aspect-[16/10] overflow-hidden bg-paper-200">
        <BlogImage
          src={article.coverImage}
          alt={article.coverAlt}
          priority={priority}
          sizes="(min-width: 1024px) 380px, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="eyebrow text-ink/50">
          {article.category ? `${article.category} · ` : ""}
          {article.readingMinutes} min de lectura
        </span>
        <h2 className="text-xl font-semibold leading-snug tracking-tight text-ink group-hover:text-signal-600">{article.title}</h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-ink/65">{article.excerpt}</p>
        {article.publishedAt && (
          <time dateTime={article.publishedAt} className="mt-auto pt-2 font-mono text-xs text-ink/40">
            {formatDate(article.publishedAt)}
          </time>
        )}
      </div>
    </Link>
  );
}
