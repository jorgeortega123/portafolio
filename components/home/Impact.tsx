import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useTranslations } from "use-intl";
import { useRaw } from "@/components/site/content";
import { Container, SectionLabel } from "@/components/site/ui";

type Item = { value: number; prefix: string; suffix: string; label: string; source: string };

/** Cuenta de 0 al valor al entrar en pantalla. El HTML pre-renderizado ya trae el número final. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!inView) {
      if (!started.current) setDisplay(0);
      return;
    }
    started.current = true;
    const duration = 1400;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export default function Impact() {
  const t = useTranslations("impact");
  const items = useRaw<Item[]>("impact.items");
  return (
    <section aria-labelledby="impact-title" className="bg-paper">
      <Container className="py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionLabel>{t("label")}</SectionLabel>
          <h2 id="impact-title" className="max-w-sm text-sm text-ink/60 md:text-right">
            {t("title")}
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-px border-y border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col bg-paper py-8 sm:px-6 lg:px-8 lg:py-10 lg:first:pl-0">
              <p className="display text-[clamp(3.6rem,7vw,6.4rem)]">
                {item.prefix && <span className="text-signal">{item.prefix}</span>}
                <CountUp value={item.value} />
                {item.suffix && <span className="text-signal">{item.suffix}</span>}
              </p>
              <p className="mt-4 max-w-[26ch] text-[0.95rem] leading-snug text-ink/75">{item.label}</p>
              <p className="eyebrow mt-auto pt-6 text-ink/40">{item.source}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
