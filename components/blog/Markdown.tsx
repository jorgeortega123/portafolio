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
              <strong key={i} className="font-semibold text-gray-900">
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
              <code key={i} className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.9em] text-primary-700">
                {node.value}
              </code>
            );
          case "link": {
            const cls =
              "font-medium text-primary-600 underline decoration-primary-200 underline-offset-4 transition-colors hover:text-primary-400 hover:decoration-primary-400";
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
        <h2 key={key} id={block.id} className="scroll-mt-24 pt-6 text-2xl font-bold leading-tight text-gray-900 lg:text-[1.75rem]">
          <InlineNodes nodes={block.children} />
        </h2>
      ) : (
        <h3 key={key} id={block.id} className="scroll-mt-24 pt-2 text-xl font-semibold text-gray-900">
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
          className={`space-y-2 pl-6 marker:text-primary-400 ${block.ordered ? "list-decimal marker:font-semibold" : "list-disc"}`}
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
        <div key={key} className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse text-left text-[0.95rem]">
            <thead className="bg-primary-50 text-gray-900">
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
                <tr key={r} className="border-t border-gray-200 align-top">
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
                className={`rounded-xl bg-gray-100 ${single ? "mx-auto h-auto max-h-[75vh] w-auto max-w-full object-contain" : "aspect-[4/3] w-full object-cover"}`}
              />
              {img.caption && <figcaption className="text-sm leading-snug text-gray-500">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      );
    }
    case "tip":
      return (
        <aside key={key} className="rounded-xl border-l-4 border-primary-400 bg-primary-50/60 px-5 py-4 text-gray-800">
          {block.label && <strong className="mr-1 text-primary-700">{block.label}:</strong>}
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
        <pre key={key} className="overflow-x-auto rounded-xl bg-[#0f1117] p-4 text-sm leading-relaxed text-gray-100">
          <code data-lang={block.lang || undefined}>{block.value}</code>
        </pre>
      );
  }
}

export default function Markdown({ blocks, photos }: { blocks: Block[]; photos: Record<string, PhotoInfo> }) {
  return (
    <div className="space-y-5 text-[1.07rem] leading-[1.8] text-gray-700">
      {blocks.map((block, i) => renderBlock(block, i, photos))}
    </div>
  );
}
