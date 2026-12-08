import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { buildLlmsFullTxt, textResponse } from "@/lib/llms";

/** Todo el contenido del sitio (proyectos en detalle y artículos completos) para LLMs. */
export async function loader() {
  return textResponse(buildLlmsFullTxt(await fetchPublishedArticles()));
}
