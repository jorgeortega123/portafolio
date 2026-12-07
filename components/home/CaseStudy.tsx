import { useTranslations } from "use-intl";
import Link from "@/components/compat/Link";
import { useRaw, usePortfolio } from "@/components/site/content";
import { FlowDiagram } from "@/components/site/ProjectVisual";
import { ArrowUpRight, Container, EmTitle, Reveal, SectionLabel } from "@/components/site/ui";
import StackMarquee from "./StackMarquee";

type Result = { v: string; l: string };
type Step = { n: string; d: string };

export default function CaseStudy() {
  const t = useTranslations("case");
  const built = useRaw<string[]>("case.built");
  const results = useRaw<Result[]>("case.results");
  const flow = useRaw<Step[]>("case.flow");
  const stack = useRaw<string[]>("case.stack");
  const { proyectos, projectPath } = usePortfolio();
  const agent = proyectos.find((p) => p.id === "whatsapp-agent");

  return (
    <section id="caso" aria-labelledby="caso-title" className="relative overflow-hidden bg-ink text-paper">
      <StackMarquee />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-40 h-[32rem] w-[32rem] rounded-full bg-signal/10 blur-[140px]" />

      <Container className="relative py-24 lg:py-32">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="02" tone="dark">
            {t("label")}
          </SectionLabel>
          <p className="eyebrow text-paper/50">
            {t("company")} <span className="normal-case tracking-normal text-paper/35">({t("formerly")})</span> · {t("role")} · {t("period")}
          </p>
        </div>

        <Reveal>
          <h2 id="caso-title" className="display mt-10 max-w-[19ch] text-balance text-[clamp(2.4rem,5.6vw,5.2rem)]">
            <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/70">{t("context")}</p>
        </Reveal>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-paper/45">{t("builtLabel")}</p>
            <ol className="mt-6 divide-y divide-paper/10 border-y border-paper/10">
              {built.map((item, i) => (
                <li key={item} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5">
                  <span className="pt-1 font-mono text-xs text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <p className="leading-relaxed text-paper/85">{item}</p>
                </li>
              ))}
            </ol>

            <p className="eyebrow mt-14 text-paper/45">{t("resultLabel")}</p>
            <div className="mt-5 grid grid-cols-3 gap-px border border-paper/10 bg-paper/10">
              {results.map((r) => (
                <div key={r.l} className="bg-ink p-4 sm:p-6">
                  <p className="display text-[clamp(2rem,4vw,3.4rem)]">{r.v}</p>
                  <p className="mt-2 text-xs leading-snug text-paper/60 sm:text-sm">{r.l}</p>
                </div>
              ))}
            </div>

            <p className="eyebrow mt-14 text-paper/45">{t("stackLabel")}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {stack.map((s) => (
                <li key={s} className="rounded-full border border-paper/15 px-2.5 py-1 font-mono text-[0.68rem] text-paper/70">
                  {s}
                </li>
              ))}
            </ul>

            {agent && (
              <Link
                href={projectPath(agent)}
                className="group mt-12 inline-flex items-center gap-2 rounded-full border border-paper/20 px-5 py-3 text-sm transition-colors hover:border-signal hover:text-signal"
              >
                {t("cta")}
                <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow mb-6 text-paper/45">{t("flowLabel")}</p>
              <FlowDiagram steps={flow} />
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
