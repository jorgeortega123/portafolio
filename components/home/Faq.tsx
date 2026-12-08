import { useTranslations } from "use-intl";
import { useRaw } from "@/components/site/content";
import { dataPage } from "@/context/dataPage";
import { Container, EmTitle, SectionLabel } from "@/components/site/ui";

type Item = { q: string; a: string };

/** Si la respuesta menciona el correo, se vuelve enlace. */
function Answer({ text }: { text: string }) {
  const [before, after] = text.split(dataPage.email);
  if (after === undefined) return <>{text}</>;
  return (
    <>
      {before}
      <a href={`mailto:${dataPage.email}`} className="link-underline font-medium text-ink">
        {dataPage.email}
      </a>
      {after}
    </>
  );
}

/**
 * Preguntas frecuentes. Con <details> nativo: todo el texto está en el HTML
 * pre-renderizado (lo leen Google y los LLMs) y funciona sin JavaScript.
 * Las mismas preguntas van como FAQPage en el JSON-LD de la portada.
 */
export default function Faq() {
  const t = useTranslations("faq");
  const items = useRaw<Item[]>("faq.items");

  return (
    <section id="preguntas" aria-labelledby="preguntas-title" className="border-t border-ink/10 bg-paper">
      <Container className="grid gap-14 py-24 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="06">{t("label")}</SectionLabel>
            <h2 id="preguntas-title" className="display mt-8 text-[clamp(2.6rem,5vw,4.6rem)]">
              <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-ink/65">{t("intro")}</p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ul className="border-t border-ink/15">
            {items.map((item, i) => (
              <li key={item.q} className="border-b border-ink/15">
                <details className="group" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-start gap-4 py-7 sm:gap-6 [&::-webkit-details-marker]:hidden">
                    <span className="w-7 shrink-0 pt-1.5 font-mono text-xs text-ink/40 transition-colors group-open:text-signal sm:w-8">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="flex-1 text-lg font-semibold tracking-tight sm:text-xl lg:text-2xl">{item.q}</h3>
                    <span
                      aria-hidden
                      className="relative mt-0.5 h-8 w-8 shrink-0 rounded-full border border-ink/15 transition duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-paper"
                    >
                      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
                      <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
                    </span>
                  </summary>
                  <p className="-mt-2 max-w-2xl pb-8 pl-11 leading-relaxed text-ink/70 sm:pl-14">
                    <Answer text={item.a} />
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
