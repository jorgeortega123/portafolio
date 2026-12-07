import { useTranslations } from "use-intl";
import { useLocation } from "react-router";
import Link from "@/components/compat/Link";
import { dataPage } from "@/context/dataPage";
import { splitLocale } from "@/lib/i18n";
import { ArrowUpRight, Container, GithubIcon, LinkedinIcon, MailIcon, useQuitoTime } from "./ui";

const REPO = "https://github.com/jorgeortega123/portafolio";

export default function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const time = useQuitoTime();
  const { pathname } = useLocation();
  const isHome = splitLocale(pathname).path === "/";
  const anchor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  const links = [
    { href: anchor("trayectoria"), label: nav("work") },
    { href: anchor("proyectos"), label: nav("projects") },
    { href: "/blog", label: nav("blog") },
    { href: anchor("contacto"), label: nav("contact") },
  ];
  const socials = [
    { href: dataPage.social.github, label: "GitHub", icon: GithubIcon },
    { href: dataPage.social.linkedin, label: "LinkedIn", icon: LinkedinIcon },
    { href: `mailto:${dataPage.email}`, label: dataPage.email, icon: MailIcon },
  ];

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <Container className="grid gap-12 pb-10 pt-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-2xl font-semibold tracking-tight">{dataPage.nombre}</p>
          <p className="mt-3 max-w-sm text-paper/60">{t("tagline")}</p>
          <p className="mt-8 max-w-sm text-sm text-paper/40">{t("built")}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="space-y-3 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline text-paper/70 hover:text-paper">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <ul className="space-y-3 text-sm">
            {socials.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group inline-flex items-center gap-3 text-paper/70 hover:text-paper"
                >
                  <Icon size={16} />
                  <span className="link-underline">{label}</span>
                </a>
              </li>
            ))}
            <li>
              <a href={REPO} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 text-paper/70 hover:text-paper">
                <ArrowUpRight size={16} />
                <span className="link-underline">{t("source")}</span>
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="display translate-y-[22%] whitespace-nowrap text-center text-[18.5vw] text-paper/[0.05]">
          {dataPage.nombre}
        </p>
      </div>

      <div className="border-t border-paper/10">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-[0.7rem] text-paper/45">
          <p>
            © {new Date().getFullYear()} {dataPage.nombre}. {t("rights")}
          </p>
          <p className="flex items-center gap-4">
            <span>Quito · UTC−5{time ? ` · ${time}` : ""}</span>
            <a href="#main" className="hover:text-paper">
              {t("backToTop")} ↑
            </a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
