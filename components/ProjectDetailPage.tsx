import { useTranslations } from "use-intl";
import Link from "@/components/compat/Link";
import { dataPage } from "@/context/dataPage";
import type { ProjectVisual as Visual } from "@/lib/portfolio";
import { optimized } from "@/components/site/content";
import ProjectVisual, { FlowDiagram } from "@/components/site/ProjectVisual";
import { ArrowLeft, ArrowRight, ArrowUpRight, Container, GithubIcon } from "@/components/site/ui";

export interface ProjectDetailProps {
  kind: "featured" | "product" | "tool" | "early" | "client";
  id: string;
  title: string;
  summary?: string;
  /** HTML corto (con <span class="text-bold">). */
  about: string;
  tags: string[];
  img?: string;
  visual?: Visual;
  flow?: string[];
  highlights?: string[];
  web?: string;
  repo?: string;
  role?: string;
  period?: string;
  status?: string;
  update?: string;
  next?: { title: string; href: string };
}

export default function ProjectDetailPage(props: ProjectDetailProps) {
  const t = useTranslations("projectDetail");
  const { kind, id, title, summary, about, tags, img, visual, flow = [], highlights = [], web, repo, role, period, status, update, next } = props;

  const meta = [
    role && { k: t("role"), v: role },
    period && { k: t("period"), v: period },
    status && { k: t("status"), v: status },
  ].filter(Boolean) as { k: string; v: string }[];
  const hasVisual = (visual && visual !== "image") || !!img;
  const isScreenshot = kind === "client";

  return (
    <article className="bg-paper">
      <header className="bg-ink pb-14 pt-28 text-paper lg:pt-36">
        <Container>
          <Link href="/#proyectos" className="eyebrow group inline-flex items-center gap-2 text-paper/55 hover:text-paper">
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
            {t("backToProjects")}
          </Link>
          <p className="eyebrow mt-12 text-signal">{t(`kinds.${kind}`)}</p>
          <h1 className="display mt-4 text-balance text-[clamp(2.8rem,7.5vw,6.6rem)]">{title}</h1>
          {summary && <p className="mt-6 max-w-2xl text-xl leading-relaxed text-paper/70">{summary}</p>}

          <div className="mt-12 flex flex-col gap-8 border-t border-paper/15 pt-6 md:flex-row md:items-end md:justify-between">
            {meta.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-10 gap-y-4 sm:grid-cols-3">
                {meta.map((m) => (
                  <div key={m.k}>
                    <dt className="eyebrow text-paper/40">{m.k}</dt>
                    <dd className="mt-1.5 text-sm text-paper/85">{m.v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex flex-wrap gap-3">
              {web && web !== repo && (
                <a
                  href={web}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-paper"
                >
                  {t("visit")} <ArrowUpRight size={16} />
                </a>
              )}
              {repo && (
                <a
                  href={repo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-3 text-sm transition-colors hover:border-paper/60"
                >
                  <GithubIcon size={16} /> {t("code")}
                </a>
              )}
            </div>
          </div>
        </Container>
      </header>

      {hasVisual && (
        <div className="bg-gradient-to-b from-ink from-50% to-paper to-50%">
          <Container>
            <div
              className={`overflow-hidden rounded-[1.4rem] bg-ink ring-1 ring-ink/10 ${
                isScreenshot ? "max-h-[80vh]" : "aspect-[16/10] lg:aspect-[16/8]"
              }`}
            >
              {isScreenshot && img ? (
                <img src={optimized(img, 1800)} alt={title} className="w-full object-cover object-top" />
              ) : (
                <ProjectVisual project={{ id, title, img: img ?? "", visual: visual ?? "image", flow }} size="hero" />
              )}
            </div>
          </Container>
        </div>
      )}

      <Container className="grid gap-16 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7">
          <h2 className="eyebrow text-ink/45">{t("overview")}</h2>
          <div className="rich-text mt-6 text-lg leading-relaxed text-ink/75" dangerouslySetInnerHTML={{ __html: about }} />

          {update && (
            <div className="mt-8 rounded-xl border border-signal/40 bg-signal/10 p-5">
              <p className="eyebrow text-signal-700">{t("note")}</p>
              <p className="mt-2 leading-relaxed text-ink/75">{update}</p>
            </div>
          )}

          {highlights.length > 0 && (
            <>
              <h2 className="eyebrow mt-16 text-ink/45">{t("highlights")}</h2>
              <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
                {highlights.map((h, i) => (
                  <li key={h} className="grid grid-cols-[2.5rem_1fr] gap-4 py-4">
                    <span className="pt-1 font-mono text-xs text-signal-600">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-relaxed text-ink/80">{h}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="space-y-14 lg:col-span-5">
          {flow.length > 0 && (
            <div>
              <h2 className="eyebrow mb-6 text-ink/45">{t("architecture")}</h2>
              <FlowDiagram steps={flow.map((n) => ({ n }))} tone="light" />
            </div>
          )}
          <div>
            <h2 className="eyebrow text-ink/45">{t("stack")}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag} className="rounded-full border border-ink/15 bg-paper-50 px-3 py-1.5 font-mono text-xs text-ink/75">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </Container>

      <section className="border-t border-ink/10 bg-paper">
        <Container className="grid gap-10 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-2xl font-semibold tracking-tight">{t("ctaTitle")}</p>
            <p className="mt-2 text-ink/65">{t("ctaText")}</p>
            <a href={`mailto:${dataPage.email}`} className="link-underline mt-5 inline-block text-xl font-medium">
              {dataPage.email}
            </a>
          </div>
          {next && (
            <Link
              href={next.href}
              className="group flex items-center justify-between gap-6 rounded-[1.2rem] bg-ink p-7 text-paper transition-transform duration-500 hover:-translate-y-1"
            >
              <span>
                <span className="eyebrow block text-paper/45">{t("next")}</span>
                <span className="mt-2 block text-2xl font-semibold tracking-tight">{next.title}</span>
              </span>
              <ArrowRight size={22} className="text-signal transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </Container>
      </section>
    </article>
  );
}
