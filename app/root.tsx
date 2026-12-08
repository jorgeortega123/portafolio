import type { ReactNode } from "react";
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
import { ChatActionProvider } from "@/context/ChatActionContext";
import Layout from "@/components/layout/Layout";
import { HTML_LANG, localeForPath, MESSAGES } from "@/lib/i18n";
import { dataPage } from "@/context/dataPage";
import NotFoundPage from "@/components/NotFoundPage";

import "../style/site.css";

export function Layout_({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <html lang={HTML_LANG[localeForPath(pathname)]}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="google-site-verification" content="M_cN_ou4U75SrL7pIYIAmNrbWc6162q8LqcFbMJ8CCc" />
        <meta name="theme-color" content="#0B0B14" />
        <link rel="icon" href="/assets/png/icon.png" />
        <link rel="apple-touch-icon" href="/assets/png/icon.png" />
        {/* Ubicación (Bing y buscadores locales) e identidad: los perfiles enlazan de vuelta a este sitio. */}
        <meta name="geo.region" content="EC-P" />
        <meta name="geo.placename" content="Quito, Ecuador" />
        <meta name="geo.position" content="-0.2167;-78.5167" />
        <meta name="ICBM" content="-0.2167, -78.5167" />
        <link rel="me" href={dataPage.social.github} />
        <link rel="me" href={dataPage.social.linkedin} />
        <link rel="me" href={`mailto:${dataPage.email}`} />
        {/* Resumen del sitio para LLMs (https://llmstxt.org). */}
        <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt" />
        <link rel="preload" href="/fonts/v2/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/v2/patrick-hand-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <Meta />
        <Links />
      </head>
      <body className="relative overflow-x-hidden">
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
  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} timeZone="America/Guayaquil">
      <HeroUIProvider>
        <ToastProvider placement="bottom-right" toastOffset={20} />
        <ChatActionProvider>
          <Layout>{children}</Layout>
        </ChatActionProvider>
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
