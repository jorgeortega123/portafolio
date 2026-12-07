import { useMemo } from "react";
import { Link } from "react-router";
import { dataPage } from "@/context/dataPage";
import { parseMarkdown, parseInline } from "@/lib/blog/markdown";
import type { Article, ArticleCard as Card } from "@/lib/blog/types";
import ArticleCard from "./ArticleCard";
import BlogImage from "./BlogImage";
import Markdown, { InlineNodes } from "./Markdown";
import ProjectCards from "./ProjectCards";
import { formatDate } from "./format";

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function TocList({ items }: { items: TocItem[] }) {
  return (
    <ol className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
          <a href={`#${item.id}`} className="text-ink/65 transition-colors hover:text-signal-600">
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Pick "Sigue leyendo": los relacionados que existan y, si faltan, los más recientes. */
function pickRelated(article: Article, others: Card[]): Card[] {
  const pool = others.filter((o) => o.slug !== article.slug);
  const chosen = article.related
    .map((slug) => pool.find((o) => o.slug === slug))
    .filter((o): o is Card => !!o);
  for (const o of pool) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(o)) chosen.push(o);
  }
  return chosen.slice(0, 3);
}

/**
 * Plantilla del artículo (de arriba abajo): migas, categoría y minutos, H1,
 * entradilla, firma y fecha, portada, resumen rápido, índice, cuerpo,
 * proyectos relacionados, preguntas frecuentes, contacto por correo y "Sigue leyendo".
 * Todo comparte una rejilla de 12 columnas: cuerpo en 7 y lateral en 4.
 */
export default function ArticleView({ article, others = [] }: { article: Article; others?: Card[] }) {
  const { blocks } = useMemo(() => parseMarkdown(article.body), [article.body]);
  const toc: TocItem[] = blocks.flatMap((b) => (b.type === "heading" ? [{ id: b.id, text: b.text, level: b.level }] : []));
  const related = pickRelated(article, others);
  const date = article.publishedAt ?? article.updatedAt;
  const mail = `mailto:${dataPage.email}?subject=${encodeURIComponent(`Sobre tu artículo: ${article.title}`)}`;

  return (
    <article className="bg-paper pb-20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <nav aria-label="Migas de pan" className="pt-8 text-sm text-ink/55">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/es-ES" className="hover:text-signal-600">
                Inicio
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link to="/blog" className="hover:text-signal-600">
                Blog
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="line-clamp-1 text-ink/75" aria-current="page">
              {article.title}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-12 gap-x-8 lg:gap-x-12">
          <div className="col-span-12 lg:col-span-7">
            <header>
              <p className="text-sm font-semibold uppercase tracking-widest text-signal-600">
                {article.category ? `${article.category} · ` : ""}
                {article.readingMinutes} min de lectura
              </p>
              <h1 className="display mt-4 text-balance text-[clamp(2.3rem,4.6vw,3.8rem)]">
                {article.title}
              </h1>
              <p className="mt-5 text-pretty text-lg leading-relaxed text-ink/65">{article.excerpt}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-2 text-sm text-ink/55">
                <span>
                  Por <span className="font-semibold text-ink/85">{dataPage.nombre}</span>, desarrollador de
                  automatización e IA en Quito
                </span>
                {date && (
                  <>
                    <span aria-hidden>·</span>
                    <time dateTime={date}>{formatDate(date)}</time>
                  </>
                )}
              </p>
            </header>

            <figure className="mt-8">
              <BlogImage
                src={article.coverImage}
                alt={article.coverAlt}
                info={article.photos[article.coverImage]}
                priority
                className="aspect-[16/9] w-full rounded-2xl bg-paper-200 object-cover"
              />
            </figure>

            {article.summary.length > 0 && (
              <section className="mt-8 rounded-2xl border border-ink/10 bg-paper-50 p-6">
                <h2 className="text-base font-bold uppercase tracking-wider text-ink">Resumen rápido</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[1.02rem] leading-relaxed text-ink/75 marker:text-signal-600">
                  {article.summary.map((s, i) => (
                    <li key={i}>
                      <InlineNodes nodes={parseInline(s)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {toc.length > 0 && (
              <details className="mt-6 rounded-2xl border border-ink/10 p-5 lg:hidden">
                <summary className="cursor-pointer font-semibold text-ink">En este artículo</summary>
                <div className="mt-4">
                  <TocList items={toc} />
                </div>
              </details>
            )}

            <div className="mt-10">
              <Markdown blocks={blocks} photos={article.photos} />
            </div>

            {article.projects.length > 0 && (
              <section className="mt-14">
                <h2 className="text-2xl font-bold text-ink">Proyectos relacionados</h2>
                <p className="mt-2 text-ink/65">Trabajos reales del portafolio donde apliqué lo que cuenta este artículo.</p>
                <div className="mt-6">
                  <ProjectCards slugs={article.projects} compact />
                </div>
              </section>
            )}

            {article.faq.length > 0 && (
              <section className="mt-14">
                <h2 className="text-2xl font-bold text-ink">Preguntas frecuentes</h2>
                <div className="mt-6 divide-y divide-ink/10 rounded-2xl border border-ink/10">
                  {article.faq.map((item, i) => (
                    <details key={i} className="group p-5" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-ink">
                        <h3 className="text-[1.05rem]">{item.q}</h3>
                        <span className="mt-0.5 text-signal-600 transition-transform group-open:rotate-45" aria-hidden>
                          +
                        </span>
                      </summary>
                      <p className="mt-3 leading-relaxed text-ink/75">
                        <InlineNodes nodes={parseInline(item.a)} />
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <section className="relative mt-14 overflow-hidden rounded-2xl bg-ink p-8 text-paper shadow-xl">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-paper/5" />
              <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-paper/5" />
              <div className="relative">
                <h2 className="text-2xl font-bold">¿Quieres aplicarlo en tu empresa?</h2>
                <p className="mt-2 max-w-xl text-white/80">
                  Cuéntame qué proceso quieres automatizar y te digo cómo lo resolvería, sin compromiso.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={mail}
                    className="rounded-full bg-signal px-5 py-3 font-semibold text-ink transition-colors hover:bg-paper"
                  >
                    Escribir por correo
                  </a>
                  <Link
                    to="/es-ES#contacto"
                    className="rounded-full border border-paper/30 px-5 py-3 font-semibold transition-colors hover:border-paper/70"
                  >
                    Enviar un mensaje
                  </Link>
                </div>
              </div>
            </section>
          </div>

          {toc.length > 0 && (
            <aside className="hidden lg:col-span-4 lg:col-start-9 lg:block">
              <div className="sticky top-24 rounded-2xl border border-ink/10 p-6">
                <p className="mb-4 text-sm font-bold uppercase tracking-wider text-ink">En este artículo</p>
                <TocList items={toc} />
              </div>
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold text-ink">Sigue leyendo</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ArticleCard key={r.slug} article={r} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
