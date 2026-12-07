import { useLocale, useTranslations } from "use-intl";
import type { Locale } from "@/lib/i18n";
import { itemPath, sectionItems, type Proyecto, type Trabajo } from "@/lib/portfolio";

/** Lee un bloque estructurado (arrays/objetos) de los mensajes del idioma actual. */
export function useRaw<T>(key: string): T {
  const t = useTranslations();
  return t.raw(key) as T;
}

/** Proyectos y trabajos del idioma actual, con la ruta de su ficha. */
export function usePortfolio() {
  const locale = useLocale() as Locale;
  return {
    locale,
    proyectos: sectionItems("proyects", locale),
    trabajos: sectionItems("trabajos", locale),
    projectPath: (p: Proyecto) => itemPath("proyects", locale, p.title),
    workPath: (t: Trabajo) => itemPath("trabajos", locale, t.title),
  };
}

/** Imagen remota servida en webp y al ancho pedido por el proxy de imágenes. */
export const optimized = (url: string, width = 1200) =>
  url.startsWith("http") ? `https://images.llampukaq.com/v1/images?url=${url}&output=webp&w=${width}&q=82` : url;
