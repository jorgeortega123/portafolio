import type { ReactNode } from "react";
import { Link } from "react-router";
import { dataPage } from "@/context/dataPage";

/**
 * Barra superior del blog. La NavBar del inicio solo aparece al pasar el Hero,
 * así que el blog lleva la suya, con el mismo borde izquierdo que el contenido.
 */
export default function BlogHeader() {
  return (
    <header className="sticky top-0 z-[21] w-full border-b border-primary-600/10 bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-3 md:px-12">
        <div className="flex items-center gap-3">
          <Link
            to="/es-ES"
            className="text-pretty border-l-4 border-primary-400 pl-3 text-[1rem] font-bold text-primary-700 transition-colors hover:text-primary-600 lg:text-[1.2rem]"
          >
            {dataPage.nombre}
          </Link>
          <span className="text-gray-300">/</span>
          <Link to="/blog" className="font-medium text-gray-700 hover:text-primary-600">
            Blog
          </Link>
        </div>
        <Link
          to="/es-ES#contacto"
          className="rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-2 text-sm font-medium tracking-wide text-white shadow-md transition-all duration-300 hover:from-primary-500 hover:to-primary-600 hover:shadow-lg"
        >
          Contactar
        </Link>
      </div>
    </header>
  );
}

/**
 * Fondo blanco de las páginas del blog y del panel. El pie del Layout original
 * está fijo detrás del contenido (z-[-1]) y se descubre al llegar al final;
 * sin un fondo opaco se vería a través de la página.
 */
export function BlogPage({ children }: { children: ReactNode }) {
  return <div className="min-h-[calc(100vh_+_350px)] bg-white">{children}</div>;
}
