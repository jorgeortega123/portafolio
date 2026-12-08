import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { buildLlmsTxt, textResponse } from "@/lib/llms";

/** Resumen del sitio para LLMs (https://llmstxt.org). */
export async function loader() {
  return textResponse(buildLlmsTxt(await fetchPublishedArticles()));
}
