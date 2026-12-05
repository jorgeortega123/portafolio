import { fetchPublishedArticles } from "@/lib/blog/api.server";
import { analyzeBlocks, parseMarkdown } from "@/lib/blog/markdown";
import { absoluteUrl } from "@/lib/site";
import { escapeXml } from "@/lib/xml";

/** Sitemap del blog con <image:image> de cada foto (portada + cuerpo). */
export async function loader() {
  const articles = await fetchPublishedArticles();
  const lastmod = (iso: string | null) => (iso ? `\n    <lastmod>${iso.slice(0, 10)}</lastmod>` : "");

  const urls = articles.map((a) => {
    const body = analyzeBlocks(parseMarkdown(a.body).blocks);
    const images = [{ src: a.coverImage, alt: a.coverAlt }, ...body.images];
    const seen = new Set<string>();
    const imageTags = images
      .filter((img) => img.src && !seen.has(img.src) && seen.add(img.src))
      .map(
        (img) =>
          `    <image:image>\n      <image:loc>${escapeXml(absoluteUrl(img.src))}</image:loc>\n    </image:image>`,
      )
      .join("\n");
    return `  <url>\n    <loc>${absoluteUrl(`/blog/${a.slug}`)}</loc>${lastmod(a.updatedAt || a.publishedAt)}\n${imageTags}\n  </url>`;
  });

  if (articles.length) {
    const newest = articles.map((a) => a.updatedAt || a.publishedAt || "").sort().pop() ?? null;
    urls.unshift(`  <url>\n    <loc>${absoluteUrl("/blog")}</loc>${lastmod(newest)}\n  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
