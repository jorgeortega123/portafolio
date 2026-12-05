import { portfolioSummary } from "@/lib/portfolio";

/**
 * Lista pública de proyectos y páginas del portafolio. La API del blog la lee
 * para validar enlaces internos y para la herramienta `buscar_proyectos` del
 * conector de Claude.
 */
export function loader() {
  return Response.json(portfolioSummary(), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
