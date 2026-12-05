import { describe, expect, it } from "vitest";
import { analyzeBlocks, countWords, parseInline, parseMarkdown, readingMinutes, slugifyHeading } from "../lib/blog/markdown";

describe("Markdown limitado del blog", () => {
  it("encabezados ## y ### con id para el índice", () => {
    const { blocks, problems } = parseMarkdown("## Qué es ERPNext?\n\n### Módulos útiles");
    expect(problems).toEqual([]);
    expect(blocks).toMatchObject([
      { type: "heading", level: 2, text: "Qué es ERPNext?", id: "que-es-erpnext" },
      { type: "heading", level: 3, id: "modulos-utiles" },
    ]);
  });

  it("rechaza H1, H4 y HTML", () => {
    expect(parseMarkdown("# Título").problems.length).toBe(1);
    expect(parseMarkdown("#### Muy profundo").problems.length).toBe(1);
    expect(parseMarkdown("Hola <b>mundo</b>").problems.length).toBeGreaterThan(0);
  });

  it("formato en línea: negrita, cursiva, código y enlaces", () => {
    expect(parseInline("**a** *b* `c` [d](/es-ES)")).toEqual([
      { type: "strong", children: [{ type: "text", value: "a" }] },
      { type: "text", value: " " },
      { type: "em", children: [{ type: "text", value: "b" }] },
      { type: "text", value: " " },
      { type: "code", value: "c" },
      { type: "text", value: " " },
      { type: "link", href: "/es-ES", children: [{ type: "text", value: "d" }] },
    ]);
  });

  it("listas, tablas, consejo, proyectos y código", () => {
    const md = [
      "- uno",
      "- dos",
      "",
      "1. primero",
      "2. segundo",
      "",
      "| A | B |",
      "|---|---|",
      "| 1 | 2 |",
      "",
      "> **Consejo:** empieza pequeño.",
      "",
      "[[proyectos: jandrea, sri-facturacion-api]]",
      "",
      "```yaml",
      "a: 1",
      "```",
    ].join("\n");
    const { blocks, problems } = parseMarkdown(md);
    expect(problems).toEqual([]);
    expect(blocks.map((b) => b.type)).toEqual(["list", "list", "table", "tip", "projects", "code"]);
    expect(blocks[1]).toMatchObject({ ordered: true });
    expect(blocks[3]).toMatchObject({ label: "Consejo" });
    expect(blocks[4]).toMatchObject({ slugs: ["jandrea", "sri-facturacion-api"] });
    expect(blocks[5]).toMatchObject({ lang: "yaml", value: "a: 1" });
  });

  it("fotos seguidas forman filas de máximo 3, con pie de foto", () => {
    const img = (n: number) => `![Foto número ${n} del proyecto](https://x.com/${n}.jpg "Pie ${n}")`;
    const { blocks } = parseMarkdown([1, 2, 3, 4].map(img).join("\n"));
    expect(blocks).toHaveLength(2);
    expect(blocks[0]).toMatchObject({ type: "images" });
    expect((blocks[0] as { images: unknown[] }).images).toHaveLength(3);
    expect((blocks[1] as { images: { caption?: string }[] }).images[0].caption).toBe("Pie 4");
  });

  it("un bloque de código sin cerrar es un problema", () => {
    expect(parseMarkdown("```js\nconst a = 1;").problems.length).toBe(1);
  });

  it("análisis: palabras sin contar código, enlaces, fotos y proyectos", () => {
    const { blocks } = parseMarkdown(
      "Uno dos tres [cuatro](/es-ES).\n\n```\nesto no cuenta\n```\n\n![Alt suficientemente largo](https://x.com/a.jpg)\n\n[[proyectos: jandrea]]",
    );
    const a = analyzeBlocks(blocks);
    expect(a.words).toBe(4);
    expect(a.links).toEqual(["/es-ES"]);
    expect(a.images.map((i) => i.src)).toEqual(["https://x.com/a.jpg"]);
    expect(a.projects).toEqual(["jandrea"]);
  });

  it("utilidades", () => {
    expect(slugifyHeading("¿Cuánto cuesta? ¡Depende!")).toBe("cuanto-cuesta-depende");
    expect(countWords("hola — mundo 2026")).toBe(3);
    expect(readingMinutes(100)).toBe(1);
    expect(readingMinutes(1000)).toBe(5);
  });
});
