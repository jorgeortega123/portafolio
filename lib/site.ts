import { dataPage } from "@/context/dataPage";

/** URL pública del sitio (sin barra final). */
export const SITE_URL = dataPage.siteUrl;

/**
 * API del backend (Cloudflare Worker). En el navegador se puede cambiar con
 * VITE_API_URL; en el build, el blog lee BLOG_API_URL (ver lib/blog/api.server.ts).
 */
export const PUBLIC_API_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) || "https://ai.jorge.it.com";

/** "/blog/x" -> "https://www.jorge.it.com/blog/x" */
export const absoluteUrl = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);
