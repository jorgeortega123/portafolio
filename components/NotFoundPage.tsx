import Link from "@/components/compat/Link";
import { useTranslations } from "use-intl";
import { ArrowLeft, Container } from "@/components/site/ui";

export default function NotFoundPage() {
  const t = useTranslations("notFound");
  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-ink text-paper">
      <p
        aria-hidden
        className="display pointer-events-none absolute -bottom-[6vw] right-[-2vw] select-none text-[42vw] leading-none text-paper/[0.04]"
      >
        404
      </p>
      <Container className="relative py-32">
        <p className="eyebrow text-signal">404</p>
        <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.8rem,7vw,6rem)]">{t("title")}</h1>
        <p className="mt-6 max-w-md text-lg text-paper/65">{t("description")}</p>
        <Link
          href="/"
          className="group mt-10 inline-flex items-center gap-2 rounded-full bg-signal px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-paper"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
          {t("back")}
        </Link>
      </Container>
    </section>
  );
}
