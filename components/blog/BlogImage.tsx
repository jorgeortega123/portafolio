import type { ImgHTMLAttributes } from "react";
import type { PhotoInfo } from "@/lib/blog/types";

const PROXY = "https://images.llampukaq.com/v1/images";
const WIDTHS = [480, 800, 1200, 1600];

/** srcset en webp a través del proxy de imágenes (solo para URLs públicas https). */
export function webpSrcSet(src: string, maxWidth?: number | null): string | undefined {
  if (!/^https:\/\//.test(src) || /localhost|127\.0\.0\.1/.test(src)) return undefined;
  const widths = WIDTHS.filter((w) => !maxWidth || w <= maxWidth);
  if (!widths.length) widths.push(WIDTHS[0]);
  return widths
    .map((w) => `${PROXY}?url=${encodeURIComponent(src)}&output=webp&w=${w}&q=78 ${w}w`)
    .join(", ");
}

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src: string;
  alt: string;
  /** Pie de foto: también se usa como `title` (si no hay, el alt). */
  caption?: string;
  info?: PhotoInfo;
  sizes?: string;
  priority?: boolean;
}

/** Foto del blog: alt + title, width/height para evitar saltos, srcset webp y carga diferida. */
export default function BlogImage({ src, alt, caption, info, sizes, priority, className, ...rest }: Props) {
  return (
    <img
      src={src}
      srcSet={webpSrcSet(src, info?.width)}
      sizes={sizes ?? "(min-width: 1024px) 720px, 100vw"}
      alt={alt}
      title={caption || alt}
      width={info?.width ?? undefined}
      height={info?.height ?? undefined}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // React 18 no conoce fetchPriority: se pasa en minúsculas como atributo HTML.
      {...(priority ? { fetchpriority: "high" } : {})}
      className={className}
      {...rest}
    />
  );
}
