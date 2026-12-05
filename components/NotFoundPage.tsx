import Link from "@/components/compat/Link";
import { useTranslations } from "use-intl";

export default function NotFoundPage() {
  const t = useTranslations("notFound");
  return (
    <section
      className="flex min-h-[80vh] items-center justify-center bg-[#0f1117] px-6 text-white"
      style={{
        backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="max-w-[560px] text-center">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">404</p>
        <h1 className="fondo-bold mt-4 text-4xl sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-gray-400">{t("description")}</p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-gray-950 hover:bg-emerald-400"
        >
          {t("back")}
        </Link>
      </div>
    </section>
  );
}
