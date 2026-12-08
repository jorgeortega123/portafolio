import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { buildLlmsTxt, textResponse } from "@/lib/llms";

/** /llm.txt: el mismo contenido que /llms.txt, para quien lo busque en singular. */
export async function loader() {
  return textResponse(buildLlmsTxt(await fetchPublishedArticles()));
}
