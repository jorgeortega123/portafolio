import { useEffect, type ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
} from "react-router";
import { IntlProvider } from "use-intl";
import { HeroUIProvider } from "@heroui/system";
import { ToastProvider } from "@heroui/react";
import { IconsProvider } from "@llampukaq/icons";
import MainContextComponent from "@/context/MainContext";
import { ChatActionProvider } from "@/context/ChatActionContext";
import Layout from "@/components/layout/Layout";
import { localeForPath, MESSAGES } from "@/lib/i18n";
import NotFoundPage from "@/components/NotFoundPage";

import "../style/index.css";
import "../style/efectos.css";
import "../style/font.css";
import "../style/principal.css";

const TAILWIND_CDN = "https://cdn.tailwindcss.com";

/**
 * Algunas clases se arman en tiempo de ejecución (p. ej. w-[${n}%] en el Hero)
 * y solo las genera el Tailwind del CDN. Se carga después de hidratar: si se
 * cargara en el <head>, inyectaría estilos antes de que React hidrate y React 18
 * lo tomaría como un desajuste del HTML.
 */
function useTailwindCdn() {
  useEffect(() => {
    if (document.querySelector(`script[src="${TAILWIND_CDN}"]`)) return;
    const script = document.createElement("script");
    script.src = TAILWIND_CDN;
    document.head.appendChild(script);
  }, []);
}

export function Layout_({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <html lang={localeForPath(pathname)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="google-site-verification" content="M_cN_ou4U75SrL7pIYIAmNrbWc6162q8LqcFbMJ8CCc" />
        <link rel="icon" href="/assets/png/icon.png" />
        <Meta />
        <Links />
      </head>
      <body className=" overflow-x-hidden relative ">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
export { Layout_ as Layout };

function Providers({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const locale = localeForPath(pathname);
  useTailwindCdn();
  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} timeZone="America/Guayaquil">
      <HeroUIProvider>
        <ToastProvider placement="bottom-right" toastOffset={20} />
        <IconsProvider>
          <MainContextComponent>
            <ChatActionProvider>
              <Layout>{children}</Layout>
            </ChatActionProvider>
          </MainContextComponent>
        </IconsProvider>
      </HeroUIProvider>
    </IntlProvider>
  );
}

export default function App() {
  return (
    <Providers>
      <Outlet />
    </Providers>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  if (!notFound) console.error(error);
  return (
    <Providers>
      <NotFoundPage />
    </Providers>
  );
}

export function HydrateFallback() {
  return null;
}
