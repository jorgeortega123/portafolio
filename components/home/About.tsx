import { useTranslations } from "use-intl";
import { useRaw } from "@/components/site/content";
import { ArrowUpRight, Container, Reveal, SectionLabel } from "@/components/site/ui";

type Segment = { t?: string; em?: string };
type Fact = { k: string; v: string };
type Capability = { title: string; text: string; tools: string[] };

export default function About() {
  const t = useTranslations("about");
  const statement = useRaw<Segment[]>("about.statement");
  const body = useRaw<string[]>("about.body");
  const facts = useRaw<Fact[]>("about.facts");
  const capabilities = useRaw<Capability[]>("about.capabilities");

  return (
    <section id="perfil" aria-labelledby="perfil-title" className="border-t border-ink/10 bg-paper">
      <Container className="py-24 lg:py-32">
        <SectionLabel index="01">{t("label")}</SectionLabel>

        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal>
              <h2
                id="perfil-title"
                className="display text-balance text-[clamp(2rem,4.2vw,3.7rem)] font-medium leading-[1.04] tracking-[-0.035em]"
              >
                {statement.map((s, i) => (s.em ? <em key={i}>{s.em}</em> : <span key={i}>{s.t}</span>))}
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 grid gap-6 leading-relaxed text-ink/70 md:grid-cols-2">
              {body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
          </div>

          <Reveal delay={0.15} className="lg:col-span-4">
            <dl className="divide-y divide-ink/15 border-y border-ink/15">
              {facts.map((f) => (
                <div key={f.k} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="eyebrow shrink-0 text-ink/45">{f.k}</dt>
                  <dd className="text-right text-sm">{f.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="mt-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionLabel>{t("capLabel")}</SectionLabel>
            <h3 className="max-w-xl text-balance text-2xl font-medium leading-tight tracking-tight lg:text-right">
              {t("capTitle")}
            </h3>
          </div>
          <div className="mt-10 grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c, i) => (
              <article
                key={c.title}
                className="group flex flex-col bg-paper p-7 transition-colors duration-500 hover:bg-ink hover:text-paper lg:p-9"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-ink/40 transition-colors group-hover:text-signal">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <ArrowUpRight size={18} className="opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </div>
                <h4 className="mt-12 text-2xl font-semibold tracking-tight">{c.title}</h4>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/65 transition-colors group-hover:text-paper/70">
                  {c.text}
                </p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-7">
                  {c.tools.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[0.68rem] leading-none text-ink/70 transition-colors group-hover:border-paper/20 group-hover:text-paper/75"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
