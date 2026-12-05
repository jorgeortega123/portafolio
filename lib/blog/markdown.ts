/**
 * Markdown limitado del blog. Sin HTML: el texto se convierte en un árbol y la
 * web lo pinta con componentes de React, así que nada del artículo se inyecta
 * como HTML.
 *
 * ESTE ARCHIVO ESTÁ DUPLICADO en portafolio-backend/src/blog/markdown.ts (el
 * validador lo usa). Si cambias la sintaxis, cambia los dos.
 *
 * Sintaxis admitida:
 *   ## Sección / ### Subsección
 *   Párrafos, **negrita**, *cursiva*, `código`, [enlace](/ruta)
 *   - listas / 1. listas numeradas
 *   | tablas | con | cabecera |  (segunda línea |---|---|)
 *   ![alt](url "pie de foto")   foto en su propia línea; 2-3 seguidas = fila
 *   > **Consejo:** texto         bloque de consejo
 *   [[proyectos: slug-1, slug-2]] tarjetas de proyectos del portafolio
 *   ```lang ... ```              bloque de código
 */

export type Inline =
  | { type: "text"; value: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; children: Inline[] };

export interface ImageNode {
  src: string;
  alt: string;
  caption?: string;
}

export type Block =
  | { type: "heading"; level: 2 | 3; text: string; id: string; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; header: Inline[][]; rows: Inline[][][] }
  | { type: "images"; images: ImageNode[] }
  | { type: "tip"; label: string | null; children: Inline[] }
  | { type: "projects"; slugs: string[] }
  | { type: "code"; lang: string; value: string };

export interface ParseResult {
  blocks: Block[];
  /** Sintaxis no admitida que se encontró (el validador las convierte en errores). */
  problems: string[];
}

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const IMAGE = /^!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)$/;
const PROJECTS = /^\[\[\s*proyectos?\s*:\s*(.*?)\s*\]\]$/i;
const UL = /^\s*[-*+]\s+(.*)$/;
const OL = /^\s*\d+[.)]\s+(.*)$/;
const TABLE_SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const HTML_TAG = /<\/?[a-z][a-z0-9-]*(\s[^<>]*)?\/?>/i;
const MAX_PER_ROW = 3;

export function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "seccion"
  );
}

const isAlnum = (ch: string | undefined) => !!ch && /[\p{L}\p{N}]/u.test(ch);

/** Busca el cierre de un delimitador simple (* o _) que no vaya precedido de espacio. */
function findClosing(src: string, delim: string, from: number): number {
  for (let j = from; j < src.length; j++) {
    if (src[j] === "\\") {
      j++;
      continue;
    }
    if (src[j] === delim && src[j - 1] !== " " && src[j + 1] !== delim) {
      if (delim === "_" && isAlnum(src[j + 1])) continue;
      return j;
    }
  }
  return -1;
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ type: "text", value: buf });
    buf = "";
  };
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\" && i + 1 < src.length && /[\\`*_[\]()#>!|-]/.test(src[i + 1])) {
      buf += src[i + 1];
      i += 2;
      continue;
    }
    if (ch === "`") {
      const end = src.indexOf("`", i + 1);
      if (end > i + 1) {
        flush();
        out.push({ type: "code", value: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (src.startsWith("**", i)) {
      const end = src.indexOf("**", i + 2);
      if (end > i + 2) {
        flush();
        out.push({ type: "strong", children: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if ((ch === "*" || ch === "_") && src[i + 1] && src[i + 1] !== " " && src[i + 1] !== ch) {
      const opensWord = ch === "*" || !isAlnum(src[i - 1]);
      const end = opensWord ? findClosing(src, ch, i + 1) : -1;
      if (end > i + 1) {
        flush();
        out.push({ type: "em", children: parseInline(src.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (ch === "[" && src[i + 1] !== "[") {
      const m = /^\[([^\]]+)\]\(\s*([^)\s]+)\s*\)/.exec(src.slice(i));
      if (m) {
        flush();
        out.push({ type: "link", href: m[2], children: parseInline(m[1]) });
        i += m[0].length;
        continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

export function inlineText(nodes: Inline[]): string {
  return nodes
    .map((n) => (n.type === "text" || n.type === "code" ? n.value : inlineText(n.children)))
    .join("");
}

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => parseInline(cell.trim().replace(/\\\|/g, "|")));

export function parseMarkdown(source: string): ParseResult {
  const lines = (source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  const problems = new Set<string>();
  const ids = new Map<string, number>();
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      blocks.push({ type: "paragraph", children: parseInline(para.join(" ")) });
      para = [];
    }
  };
  const uniqueId = (text: string) => {
    const base = slugifyHeading(text);
    const n = (ids.get(base) ?? 0) + 1;
    ids.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      flushPara();
      i++;
      continue;
    }

    // Bloque de código: todo lo de dentro se toma literal (y puede contener HTML).
    if (line.startsWith("```")) {
      flushPara();
      const lang = line.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      if (i >= lines.length) problems.add("Un bloque de código ``` no está cerrado.");
      blocks.push({ type: "code", lang, value: code.join("\n") });
      i++;
      continue;
    }

    if (HTML_TAG.test(line.replace(/`[^`]*`/g, ""))) {
      problems.add("No se admite HTML en el cuerpo: usa la sintaxis Markdown del blog.");
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flushPara();
      const hashes = heading[1].length;
      if (hashes !== 2 && hashes !== 3) {
        problems.add(
          hashes === 1
            ? "El cuerpo no puede tener # (H1): el título ya es el H1. Usa ## y ###."
            : "Solo se admiten encabezados ## y ###.",
        );
      }
      const children = parseInline(heading[2]);
      const text = inlineText(children);
      blocks.push({ type: "heading", level: hashes <= 2 ? 2 : 3, text, id: uniqueId(text), children });
      i++;
      continue;
    }

    const projects = PROJECTS.exec(line);
    if (projects) {
      flushPara();
      const slugs = projects[1]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      blocks.push({ type: "projects", slugs });
      i++;
      continue;
    }

    if (IMAGE.test(line)) {
      flushPara();
      const group: ImageNode[] = [];
      while (i < lines.length && IMAGE.test(lines[i].trim())) {
        const m = IMAGE.exec(lines[i].trim())!;
        group.push({ alt: m[1].trim(), src: m[2], caption: m[3]?.trim() || undefined });
        i++;
      }
      for (let k = 0; k < group.length; k += MAX_PER_ROW) {
        blocks.push({ type: "images", images: group.slice(k, k + MAX_PER_ROW) });
      }
      continue;
    }

    if (line.startsWith("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
      flushPara();
      const header = splitRow(line);
      const rows: Inline[][][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = splitRow(lines[i]);
        while (row.length < header.length) row.push([]);
        rows.push(row.slice(0, header.length));
        i++;
      }
      blocks.push({ type: "table", header, rows });
      continue;
    }

    if (line.startsWith(">")) {
      flushPara();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const text = quote.join(" ").trim();
      const label = /^\*\*([^*]{2,30}?):?\*\*:?\s*/.exec(text);
      blocks.push({
        type: "tip",
        label: label ? label[1].replace(/:$/, "") : null,
        children: parseInline(label ? text.slice(label[0].length) : text),
      });
      continue;
    }

    const ul = UL.exec(raw);
    const ol = ul ? null : OL.exec(raw);
    if (ul || ol) {
      flushPara();
      const ordered = !!ol;
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i];
        const m = ordered ? OL.exec(current) : UL.exec(current);
        if (m) {
          items.push(m[1]);
        } else if (current.trim() && /^\s{2,}/.test(current) && items.length) {
          items[items.length - 1] += ` ${current.trim()}`; // continuación del elemento
        } else {
          break;
        }
        i++;
      }
      blocks.push({ type: "list", ordered, items: items.map((it) => parseInline(it.trim())) });
      continue;
    }

    para.push(line);
    i++;
  }
  flushPara();
  return { blocks, problems: [...problems] };
}

export const countWords = (text: string) =>
  text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

export interface BodyAnalysis {
  /** Palabras de texto (sin contar bloques de código). */
  words: number;
  headings: { level: 2 | 3; text: string; id: string }[];
  images: ImageNode[];
  links: string[];
  projects: string[];
  /** Las primeras ~100 palabras, para comprobar la palabra clave. */
  intro: string;
  /** Todo el texto visible (sin código), para buscar precios y superlativos. */
  text: string;
}

function collectLinks(nodes: Inline[], into: string[]) {
  for (const n of nodes) {
    if (n.type === "link") into.push(n.href);
    if (n.type === "strong" || n.type === "em" || n.type === "link") collectLinks(n.children, into);
  }
}

export function analyzeBlocks(blocks: Block[]): BodyAnalysis {
  const texts: string[] = [];
  const links: string[] = [];
  const result: BodyAnalysis = { words: 0, headings: [], images: [], links, projects: [], intro: "", text: "" };
  for (const b of blocks) {
    switch (b.type) {
      case "heading":
        result.headings.push({ level: b.level, text: b.text, id: b.id });
        texts.push(b.text);
        collectLinks(b.children, links);
        break;
      case "paragraph":
      case "tip":
        texts.push(inlineText(b.children));
        collectLinks(b.children, links);
        break;
      case "list":
        for (const item of b.items) {
          texts.push(inlineText(item));
          collectLinks(item, links);
        }
        break;
      case "table":
        for (const row of [b.header, ...b.rows]) {
          for (const cell of row) {
            texts.push(inlineText(cell));
            collectLinks(cell, links);
          }
        }
        break;
      case "images":
        result.images.push(...b.images);
        for (const img of b.images) if (img.caption) texts.push(img.caption);
        break;
      case "projects":
        result.projects.push(...b.slugs);
        break;
      case "code":
        break;
    }
  }
  result.text = texts.join("\n");
  result.words = countWords(result.text);
  result.intro = result.text.split(/\s+/).slice(0, 100).join(" ");
  return result;
}

export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));
