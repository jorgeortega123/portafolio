import { useTranslations } from "use-intl";
import Link from "@/components/compat/Link";
import type { Proyecto, Trabajo } from "@/lib/portfolio";
import { optimized, usePortfolio } from "@/components/site/content";
import ProjectVisual from "@/components/site/ProjectVisual";
import { ArrowUpRight, Container, EmTitle, Reveal, SectionLabel } from "@/components/site/ui";

function Tags({ tags, tone = "dark", max = 5 }: { tags: string[]; tone?: "dark" | "light"; max?: number }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.slice(0, max).map((tag) => (
        <li
          key={tag}
          className={`rounded-full border px-2.5 py-1 font-mono text-[0.66rem] leading-none ${
            tone === "dark" ? "border-paper/15 text-paper/65" : "border-ink/15 text-ink/65"
          }`}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

function SubHeading({ children, count }: { children: string; count: number }) {
  return (
    <div className="mb-8 mt-24 flex items-baseline justify-between border-b border-ink/15 pb-4">
      <h3 className="text-xl font-semibold tracking-tight">{children}</h3>
      <span className="font-mono text-xs text-ink/40">{String(count).padStart(2, "0")}</span>
    </div>
  );
}

/** Tarjeta grande (oscura) para los proyectos destacados. `wide` la pone en horizontal. */
function FeaturedCard({ project, href, wide, label }: { project: Proyecto; href: string; wide?: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`group flex h-full flex-col overflow-hidden rounded-[1.4rem] bg-ink text-paper ring-1 ring-ink/10 transition-transform duration-500 hover:-translate-y-1 ${
        wide ? "lg:col-span-2 lg:flex-row" : ""
      }`}
    >
      <div className={`relative aspect-[16/10] overflow-hidden ${wide ? "lg:aspect-auto lg:min-h-[28rem] lg:w-[58%]" : ""}`}>
        <ProjectVisual project={project} />
      </div>
      <div className={`flex flex-1 flex-col gap-4 p-7 lg:p-9 ${wide ? "lg:justify-center" : ""}`}>
        <div className="flex items-center justify-between gap-4">
          <span className="eyebrow text-signal">{project.status}</span>
          {project.year && <span className="font-mono text-xs text-paper/40">{project.year}</span>}
        </div>
        <h4 className={`font-semibold tracking-tight ${wide ? "text-4xl lg:text-5xl" : "text-3xl"}`}>{project.title}</h4>
        <p className="max-w-xl leading-relaxed text-paper/65">{project.summary}</p>
        <Tags tags={project.tags} />
        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm text-paper/80 group-hover:text-signal">
          {label}
          <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Tarjeta con imagen (productos y trabajos para clientes). */
function ImageCard({
  href,
  img,
  title,
  eyebrow,
  text,
  tags,
  tall,
}: {
  href: string;
  img: string;
  title: string;
  eyebrow: string;
  text: string;
  tags: string[];
  tall?: boolean;
}) {
  return (
    <Link href={href} className="group flex flex-col">
      <div
        className={`overflow-hidden rounded-[1.2rem] bg-ink ring-1 ring-ink/10 ${tall ? "aspect-[4/3]" : "aspect-[1200/630]"}`}
      >
        <img
          src={optimized(img, 1100)}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-ink/45">{eyebrow}</p>
          <h4 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h4>
          <p className="mt-2 max-w-lg leading-relaxed text-ink/65">{text}</p>
          <div className="mt-4">
            <Tags tags={tags} tone="light" max={4} />
          </div>
        </div>
        <ArrowUpRight size={22} className="mt-6 shrink-0 text-ink/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
      </div>
    </Link>
  );
}

export default function Projects() {
  const t = useTranslations("projects");
  const { proyectos, trabajos, projectPath, workPath } = usePortfolio();
  const by = (kind: Proyecto["kind"]) => proyectos.filter((p) => p.kind === kind);
  const featured = by("featured");
  const products = by("product");
  const tools = by("tool");
  const early = by("early");

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="border-t border-ink/10 bg-paper">
      <Container className="py-24 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="04">{t("label")}</SectionLabel>
            <h2 id="proyectos-title" className="display mt-8 max-w-[16ch] text-[clamp(2.6rem,5.6vw,5.2rem)]">
              <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
            </h2>
          </div>
          <p className="max-w-md leading-relaxed text-ink/65 lg:col-span-4">{t("intro")}</p>
        </div>

        {/* Destacados */}
        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={i === 0 ? 0 : 0.08} className={i === 0 ? "lg:col-span-2" : ""}>
              <FeaturedCard project={p} href={projectPath(p)} wide={i === 0} label={t("details")} />
            </Reveal>
          ))}
        </div>

        {/* Productos */}
        {products.length > 0 && (
          <>
            <SubHeading count={products.length}>{t("productsLabel")}</SubHeading>
            <div className="grid gap-12 md:grid-cols-2 md:gap-8">
              {products.map((p) => (
                <ImageCard
                  key={p.id}
                  href={projectPath(p)}
                  img={p.img}
                  title={p.title}
                  eyebrow={p.status}
                  text={p.summary}
                  tags={p.tags}
                />
              ))}
            </div>
          </>
        )}

        {/* Herramientas open source: índice en filas */}
        {tools.length > 0 && (
          <>
            <SubHeading count={tools.length}>{t("toolsLabel")}</SubHeading>
            <ul className="border-t border-ink/15">
              {tools.map((p, i) => (
                <li key={p.id} className="border-b border-ink/15">
                  <Link
                    href={projectPath(p)}
                    className="group grid items-baseline gap-2 py-7 transition-[padding] duration-500 hover:pl-3 md:grid-cols-12 md:gap-6"
                  >
                    <span className="font-mono text-xs text-ink/40 group-hover:text-signal md:col-span-1">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-2xl font-semibold tracking-tight md:col-span-4 lg:text-3xl">{p.title}</span>
                    <span className="leading-relaxed text-ink/65 md:col-span-5">{p.summary}</span>
                    <span className="flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
                      <span className="font-mono text-xs text-ink/45">{p.year}</span>
                      <ArrowUpRight size={20} className="text-ink/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Trabajos para clientes */}
        {trabajos.length > 0 && (
          <>
            <SubHeading count={trabajos.length}>{t("clientsLabel")}</SubHeading>
            <div className="grid gap-12 md:grid-cols-2 md:gap-8">
              {trabajos.map((w: Trabajo) => (
                <ImageCard
                  key={w.id}
                  href={workPath(w)}
                  img={w.img}
                  title={w.title}
                  eyebrow={`${w.role} · ${w.period}`}
                  text={w.sub}
                  tags={w.tags}
                  tall
                />
              ))}
            </div>
          </>
        )}

        {/* Primeros proyectos */}
        {early.length > 0 && (
          <>
            <SubHeading count={early.length}>{t("earlyLabel")}</SubHeading>
            <p className="-mt-2 mb-8 max-w-xl text-ink/60">{t("earlyText")}</p>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {early.map((p) => (
                <li key={p.id}>
                  <Link href={projectPath(p)} className="group block">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-ink/5 ring-1 ring-ink/10">
                      <img
                        src={optimized(p.img, 640)}
                        alt={p.title}
                        loading="lazy"
                        className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                      />
                    </div>
                    <p className="mt-4 flex items-center justify-between font-semibold tracking-tight">
                      {p.title}
                      <ArrowUpRight size={16} className="text-ink/35 group-hover:text-signal" />
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink/60">{p.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Container>
    </section>
  );
}
