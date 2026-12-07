import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLocale, useTranslations } from "use-intl";
import Link from "@/components/compat/Link";
import { dataPage } from "@/context/dataPage";
import { LOCALES, splitLocale, switchLocalePath, type Locale } from "@/lib/i18n";
import { CloseIcon, Container, MenuIcon, useQuitoTime } from "./ui";

const LOCALE_LABEL: Record<Locale, string> = { "en-US": "EN", "es-ES": "ES", "zh-CN": "中文" };

/** Cambio de idioma en línea (conserva la ruta y el ancla). */
export function LocaleSwitch({ className = "" }: { className?: string }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  return (
    <div role="group" aria-label={t("language")} className={`flex items-center gap-0.5 font-mono text-[0.7rem] ${className}`}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => navigate(`${switchLocalePath(pathname, l)}${hash}`, { preventScrollReset: true })}
          className={`rounded-full px-2 py-1 transition-colors ${
            l === locale ? "bg-paper/10 text-paper" : "text-paper/45 hover:text-paper"
          }`}
        >
          {LOCALE_LABEL[l]}
        </button>
      ))}
    </div>
  );
}

export default function SiteNav() {
  const t = useTranslations("nav");
  const { pathname } = useLocation();
  const isHome = splitLocale(pathname).path === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const time = useQuitoTime();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    { id: "trayectoria", label: t("work") },
    { id: "proyectos", label: t("projects") },
    { id: "blog", label: t("blog"), href: "/blog" },
    { id: "contacto", label: t("contact") },
  ];
  // En el inicio, anclas en la misma página; fuera de él, al inicio del idioma.
  const hrefFor = (l: (typeof links)[number]) => l.href ?? (isHome ? `#${l.id}` : `/#${l.id}`);
  const solid = !isHome || scrolled || open;

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-signal px-4 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("skip")}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-paper transition-[background-color,border-color,backdrop-filter] duration-500 ${
          solid ? "border-b border-paper/10 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <Container className="flex h-16 items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-2.5" aria-label={dataPage.nombre}>
            <span aria-hidden className="h-2.5 w-2.5 bg-signal transition-transform duration-500 group-hover:rotate-45" />
            <span className="text-[0.95rem] font-semibold tracking-tight">{dataPage.nombre}</span>
          </Link>

          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-8 text-sm">
              {links.map((l, i) => (
                <li key={l.id}>
                  <Link href={hrefFor(l)} className="group flex items-baseline gap-1.5 text-paper/75 transition-colors hover:text-paper">
                    <span className="font-mono text-[0.62rem] text-paper/35 group-hover:text-signal">0{i + 1}</span>
                    <span className="link-underline">{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4">
            <p className="hidden items-center gap-2 font-mono text-[0.68rem] text-paper/60 xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {t("available")}
              {time && <span className="text-paper/35">· UIO {time}</span>}
            </p>
            <LocaleSwitch className="hidden sm:flex" />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("close") : t("menu")}
              className="-mr-2 rounded-full p-2 text-paper md:hidden"
            >
              {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </Container>
      </header>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 z-40 flex flex-col bg-ink pt-24 text-paper md:hidden">
          <Container className="flex flex-1 flex-col">
            <ul className="flex flex-col">
              {links.map((l, i) => (
                <li key={l.id} className="border-b border-paper/10">
                  <Link
                    href={hrefFor(l)}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-5 text-4xl font-semibold tracking-tight"
                  >
                    <span className="font-mono text-xs text-signal">0{i + 1}</span>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between pb-10 pt-8">
              <a href={`mailto:${dataPage.email}`} className="font-mono text-xs text-paper/70">
                {dataPage.email}
              </a>
              <LocaleSwitch />
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
