import { useEffect } from "react";
import type { MetaFunction } from "react-router";
import { useLocation, useNavigate } from "react-router";
import { localeForPath, localizePath } from "@/lib/i18n";

// Ruta antigua (/proyect?id=...): ya no tiene contenido propio, lleva a la sección de proyectos.
export const meta: MetaFunction = () => [
  { title: "Proyectos | Jorge Ortega" },
  { name: "robots", content: "noindex, follow" },
];

export default function LegacyProject() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const target = localizePath("/#proyectos", localeForPath(pathname));
  useEffect(() => {
    navigate(target, { replace: true });
  }, [navigate, target]);
  return (
    <p className="min-h-[60vh] bg-ink px-6 pt-32 text-center text-paper/60">
      <a href={target} className="underline">
        {target}
      </a>
    </p>
  );
}
