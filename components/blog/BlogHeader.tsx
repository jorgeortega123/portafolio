import type { ReactNode } from "react";
import { Link } from "react-router";
import { dataPage } from "@/context/dataPage";

/**
 * Migas de pan del blog, debajo de la barra global (fija, 4rem de alto).
 * El blog solo existe en español, así que el inicio enlazado es /es-ES.
 */
export default function BlogHeader() {
  return (
    <div className="border-b border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-5 py-4 font-mono text-xs text-ink/55 sm:px-8 lg:px-12">
        <Link to="/es-ES" className="hover:text-ink">
          {dataPage.nombre}
        </Link>
        <span aria-hidden>/</span>
        <Link to="/blog" className="text-ink hover:text-signal-600">
          Blog
        </Link>
      </div>
    </div>
  );
}

/** Fondo y margen superior (por la barra fija) de las páginas del blog y del panel. */
export function BlogPage({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-paper pt-16">{children}</div>;
}
