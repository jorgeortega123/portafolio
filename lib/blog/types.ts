/** Contrato de la API del blog (portafolio-backend, rutas /articles y /blog-photos). */

export interface FaqItem {
  q: string;
  a: string;
}

export interface PhotoInfo {
  url: string;
  thumbUrl?: string | null;
  width?: number | null;
  height?: number | null;
  alt?: string;
}

export interface ArticleCard {
  slug: string;
  title: string;
  excerpt: string;
  category: string | null;
  coverImage: string;
  coverAlt: string;
  readingMinutes: number;
  publishedAt: string | null;
  updatedAt: string;
}

export interface Article extends ArticleCard {
  id: string;
  status: "draft" | "published";
  seoTitle: string;
  description: string;
  keyword: string;
  keywords: string[];
  summary: string[];
  /** Markdown limitado (ver lib/blog/markdown.ts). */
  body: string;
  faq: FaqItem[];
  /** Slugs de proyectos/trabajos del portafolio que se muestran como tarjetas. */
  projects: string[];
  /** Slugs de otros artículos para "Sigue leyendo". */
  related: string[];
  whatsappText: string | null;
  notes?: string | null;
  wordCount: number;
  createdAt: string;
  /** Datos de cada foto usada (portada y cuerpo), por URL. */
  photos: Record<string, PhotoInfo>;
}

export interface ValidationIssue {
  rule: string;
  message: string;
}

export interface ValidationReport {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  stats: { words: number; sections: number; photos: number; internalLinks: number; projects: number };
}
