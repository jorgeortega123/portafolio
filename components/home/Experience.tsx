import { useTranslations } from "use-intl";
import { useRaw } from "@/components/site/content";
import { Container, EmTitle, SectionLabel } from "@/components/site/ui";

type Job = { period: string; role: string; company: string; note: string; text: string; tags: string[] };
type Study = { period: string; title: string; place: string };

export default function Experience() {
  const t = useTranslations("experience");
  const items = useRaw<Job[]>("experience.items");
  const education = useRaw<Study[]>("experience.education");
  const now = t("now");

  return (
    <section id="trayectoria" aria-labelledby="trayectoria-title" className="bg-paper">
      <Container className="grid gap-14 py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="03">{t("label")}</SectionLabel>
            <h2 id="trayectoria-title" className="display mt-8 text-[clamp(2.6rem,5vw,4.6rem)]">
              <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
            </h2>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ol className="border-t border-ink/15">
            {items.map((job) => {
              const current = job.period.includes(now);
              return (
                  <li key={job.company + job.period} className="group grid gap-3 border-b border-ink/15 py-9 md:grid-cols-[10.5rem_1fr] md:gap-8">
                    <p className="flex items-center gap-2 pt-1.5 font-mono text-xs text-ink/50">
                      {current && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />}
                      {job.period}
                    </p>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight lg:text-2xl">
                        {job.role}
                        <span className="font-normal text-ink/45"> — {job.company}</span>
                      </h3>
                      {job.note && <p className="eyebrow mt-1.5 text-ink/40">{job.note}</p>}
                      <p className="mt-3 max-w-2xl leading-relaxed text-ink/70">{job.text}</p>
                      <ul className="mt-5 flex flex-wrap gap-1.5">
                        {job.tags.map((tag) => (
                          <li key={tag} className="rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[0.68rem] text-ink/65">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
              );
            })}
          </ol>

          <div className="mt-16">
            <p className="eyebrow text-ink/45">{t("eduLabel")}</p>
            <ul className="mt-5 grid gap-px border border-ink/15 bg-ink/15 md:grid-cols-2">
              {education.map((e) => (
                <li key={e.title} className="bg-paper p-6">
                  <p className="font-mono text-xs text-ink/50">{e.period}</p>
                  <p className="mt-2 font-semibold tracking-tight">{e.title}</p>
                  <p className="mt-1 text-sm text-ink/60">{e.place}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
