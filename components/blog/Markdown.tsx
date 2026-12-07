import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";
import type { Block, Inline } from "@/lib/blog/markdown";
import type { PhotoInfo } from "@/lib/blog/types";
import BlogImage from "./BlogImage";
import ProjectCards from "./ProjectCards";

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

export function InlineNodes({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.type) {
          case "text":
            return <Fragment key={i}>{node.value}</Fragment>;
          case "strong":
            return (
              <strong key={i} className="font-semibold text-ink">
                <InlineNodes nodes={node.children} />
              </strong>
            );
          case "em":
            return (
              <em key={i}>
                <InlineNodes nodes={node.children} />
              </em>
            );
          case "code":
            return (
              <code key={i} className="rounded bg-paper-200 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
                {node.value}
              </code>
            );
          case "link": {
            const cls =
              "font-medium text-ink underline decoration-signal/40 underline-offset-4 transition-colors hover:text-signal-600 hover:decoration-signal";
            return isInternal(node.href) ? (
              <Link key={i} to={node.href} className={cls}>
                <InlineNodes nodes={node.children} />
              </Link>
            ) : (
              <a key={i} href={node.href} target="_blank" rel="noopener" className={cls}>
                <InlineNodes nodes={node.children} />
              </a>
            );
          }
        }
      })}
    </>
  );
}

function renderBlock(block: Block, key: number, photos: Record<string, PhotoInfo>): ReactNode {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 key={key} id={block.id} className="scroll-mt-24 pt-6 text-2xl font-bold leading-tight text-ink lg:text-[1.75rem]">
          <InlineNodes nodes={block.children} />
        </h2>
      ) : (
        <h3 key={key} id={block.id} className="scroll-mt-24 pt-2 text-xl font-semibold text-ink">
          <InlineNodes nodes={block.children} />
        </h3>
      );
    case "paragraph":
      return (
        <p key={key}>
          <InlineNodes nodes={block.children} />
        </p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          key={key}
          className={`space-y-2 pl-6 marker:text-signal-600 ${block.ordered ? "list-decimal marker:font-semibold" : "list-disc"}`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <InlineNodes nodes={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        // En móvil la tabla no fuerza un ancho mínimo: las celdas se ajustan.
        <div key={key} className="overflow-x-auto rounded-xl border border-ink/10">
          <table className="w-full border-collapse text-left text-[0.95rem]">
            <thead className="bg-paper-50 text-ink">
              <tr>
                {block.header.map((cell, i) => (
                  <th key={i} scope="col" className="px-3 py-2.5 font-semibold sm:px-4">
                    <InlineNodes nodes={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-ink/10 align-top">
                  {row.map((cell, c) => (
                    <td key={c} className="break-words px-3 py-2.5 sm:px-4">
                      <InlineNodes nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "images": {
      const single = block.images.length === 1;
      return (
        <div
          key={key}
          className={single ? "" : `grid gap-3 ${block.images.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}
        >
          {block.images.map((img, i) => (
            <figure key={i} className="space-y-2">
              <BlogImage
                src={img.src}
                alt={img.alt}
                caption={img.caption}
                info={photos[img.src]}
                sizes={single ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 640px) 360px, 100vw"}
                className={`rounded-xl bg-paper-200 ${single ? "mx-auto h-auto max-h-[75vh] w-auto max-w-full object-contain" : "aspect-[4/3] w-full object-cover"}`}
              />
              {img.caption && <figcaption className="text-sm leading-snug text-ink/55">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      );
    }
    case "tip":
      return (
        <aside key={key} className="rounded-xl border-l-4 border-signal bg-paper-50 px-5 py-4 text-ink/85">
          {block.label && <strong className="mr-1 text-ink">{block.label}:</strong>}
          <InlineNodes nodes={block.children} />
        </aside>
      );
    case "projects":
      return (
        <div key={key} className="not-prose">
          <ProjectCards slugs={block.slugs} compact />
        </div>
      );
    case "code":
      return (
        <pre key={key} className="overflow-x-auto rounded-xl bg-ink p-4 text-sm leading-relaxed text-paper">
          <code data-lang={block.lang || undefined}>{block.value}</code>
        </pre>
      );
  }
}

export default function Markdown({ blocks, photos }: { blocks: Block[]; photos: Record<string, PhotoInfo> }) {
  return (
    <div className="space-y-5 text-[1.07rem] leading-[1.8] text-ink/75">
      {blocks.map((block, i) => renderBlock(block, i, photos))}
    </div>
  );
}
