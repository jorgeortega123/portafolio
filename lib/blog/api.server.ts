import type { Article } from "./types";

/**
 * Se ejecuta solo en el build (pre-renderizado). Para construir contra la API
 * local: BLOG_API_URL=http://127.0.0.1:8787 npm run build
 */
const API_URL = (process.env.BLOG_API_URL || "https://ai.jorge.it.com").replace(/\/$/, "");

let cache: Promise<Article[]> | null = null;

/**
 * Artículos publicados. Si la API falla, el build falla (no se publica un blog
 * vacío por error); un 404 sí significa "todavía no hay blog".
 */
export function fetchPublishedArticles(): Promise<Article[]> {
  cache ??= (async () => {
    const url = `${API_URL}/articles/full`;
    let res: Response;
    try {
      res = await fetch(url, { headers: { accept: "application/json" } });
    } catch (error) {
      throw new Error(`[blog] No se pudo conectar con ${url}: ${(error as Error).message}`);
    }
    if (res.status === 404) {
      console.warn(`[blog] ${url} respondió 404: se construye el blog sin artículos.`);
      return [];
    }
    if (!res.ok) {
      throw new Error(`[blog] ${url} respondió ${res.status}. Se cancela el build.`);
    }
    const data = (await res.json()) as { articles?: Article[] };
    if (!Array.isArray(data.articles)) {
      throw new Error(`[blog] Respuesta inesperada de ${url}.`);
    }
    return data.articles;
  })();
  return cache;
}

export async function fetchArticle(slug: string): Promise<Article | undefined> {
  return (await fetchPublishedArticles()).find((a) => a.slug === slug);
}
