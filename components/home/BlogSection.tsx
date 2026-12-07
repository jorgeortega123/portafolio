import { Link } from "react-router";
import { useTranslations } from "use-intl";
import type { ArticleCard } from "@/lib/blog/types";
import { formatDate } from "@/components/blog/format";
import { useRaw } from "@/components/site/content";
import { ArrowUpRight, Container, EmTitle, SectionLabel } from "@/components/site/ui";

type Upcoming = { category: string; title: string };

/** Últimos artículos del blog; mientras no haya publicados, los temas en preparación. */
export default function BlogSection({ articles }: { articles: ArticleCard[] }) {
  const t = useTranslations("blog");
  const upcoming = useRaw<Upcoming[]>("blog.upcoming");
  const langNote = t("langNote");

  return (
    <section id="blog" aria-labelledby="blog-title" className="bg-ink text-paper">
      <Container className="grid gap-14 py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-4">
          <SectionLabel index="05" tone="dark">
            {t("label")}
          </SectionLabel>
          <h2 id="blog-title" className="display mt-8 text-[clamp(2.6rem,5vw,4.6rem)]">
            <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-paper/65">{t("intro")}</p>
          {langNote && <p className="mt-3 font-mono text-xs text-paper/40">{langNote}</p>}
          {articles.length > 0 && (
            <Link
              to="/blog"
              className="group mt-10 inline-flex items-center gap-2 rounded-full border border-paper/20 px-5 py-3 text-sm transition-colors hover:border-signal hover:text-signal"
            >
              {t("all")}
              <ArrowUpRight size={16} />
            </Link>
          )}
        </div>

        <div className="lg:col-span-8">
          <ul className="border-t border-paper/10">
            {articles.length > 0
              ? articles.map((a) => (
                  <li key={a.slug} className="border-b border-paper/10">
                    <Link to={`/blog/${a.slug}`} className="group grid gap-6 py-8 sm:grid-cols-[1fr_11rem]">
                      <div>
                        <p className="eyebrow text-paper/45">
                          {a.category ? `${a.category} · ` : ""}
                          {a.readingMinutes} {t("minutes")}
                          {a.publishedAt ? ` · ${formatDate(a.publishedAt)}` : ""}
                        </p>
                        <h3 className="mt-3 text-balance text-2xl font-medium tracking-tight transition-colors group-hover:text-signal lg:text-3xl">
                          {a.title}
                        </h3>
                        <p className="mt-3 line-clamp-2 leading-relaxed text-paper/60">{a.excerpt}</p>
                      </div>
                      <div className="hidden aspect-[4/3] overflow-hidden rounded-lg bg-ink-800 sm:block">
                        <img
                          src={a.coverImage}
                          alt={a.coverAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                    </Link>
                  </li>
                ))
              : upcoming.map((u, i) => (
                  <li key={u.title} className="grid gap-3 border-b border-paper/10 py-8 sm:grid-cols-[3rem_1fr]">
                    <span className="font-mono text-xs text-paper/35">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="eyebrow text-paper/45">
                        {u.category} · <span className="text-signal">{t("soon")}</span>
                      </p>
                      <h3 className="mt-3 text-balance text-2xl font-medium tracking-tight text-paper/85 lg:text-3xl">
                        {u.title}
                      </h3>
                    </div>
                  </li>
                ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
