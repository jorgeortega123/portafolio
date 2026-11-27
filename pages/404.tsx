import type { GetStaticPropsContext } from "next";
import Head from "next/head";
import Link from "next/link";
import { useTranslations } from "next-intl";

// Sin esto, NavBar y Footer (que viven en Layout) no tienen traducciones en el 404.
export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      messages: (await import(`../messages/${locale}.json`)).default,
      locale,
    },
  };
}

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <>
      <Head>
        <title>{`${t("title")} | Jorge Ortega`}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <section
        className="flex min-h-[80vh] items-center justify-center bg-[#0f1117] px-6 text-white"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="max-w-[560px] text-center">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
            404
          </p>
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
    </>
  );
}
