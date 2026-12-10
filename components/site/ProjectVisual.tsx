import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import type { Proyecto } from "@/lib/portfolio";
import { optimized } from "./content";

/**
 * Portadas de proyecto dibujadas con código: cada una muestra lo que el
 * proyecto hace de verdad (el XML que se firma, las llamadas MCP, el flujo del
 * agente) en lugar de una captura genérica.
 */
export default function ProjectVisual({
  project,
  size = "card",
}: {
  project: Pick<Proyecto, "id" | "visual" | "img" | "title" | "flow">;
  size?: "card" | "hero";
}) {
  const big = size === "hero";
  if (project.visual === "image" && project.img) {
    return (
      <img
        src={optimized(project.img, big ? 1800 : 1000)}
        alt={project.title}
        loading={big ? "eager" : "lazy"}
        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <Frame>
      {project.visual === "xml" && <XmlVisual big={big} />}
      {project.visual === "mcp" && <McpVisual big={big} />}
      {project.visual === "pipeline" && <PipelineVisual steps={project.flow} big={big} />}
      {project.visual === "terminal" && <TerminalVisual id={project.id} big={big} />}
      {project.visual === "image" && <Monogram title={project.title} />}
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="hairline-grid relative flex h-full w-full items-center justify-center overflow-hidden bg-ink-800 p-6 sm:p-10">
      <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-signal/20 blur-[90px]" />
      <div aria-hidden className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div className="relative w-full">{children}</div>
    </div>
  );
}

function Window({ title, children, big }: { title: string; children: ReactNode; big?: boolean }) {
  return (
    <div
      className={`mx-auto w-full overflow-hidden rounded-xl border border-paper/10 bg-ink-950/80 shadow-2xl shadow-black/40 backdrop-blur ${
        big ? "max-w-2xl" : "max-w-md"
      }`}
    >
      <div className="flex items-center gap-1.5 border-b border-paper/10 px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-paper/20" />
        <span className="h-2 w-2 rounded-full bg-paper/20" />
        <span className="h-2 w-2 rounded-full bg-paper/20" />
        <span className="ml-3 truncate font-mono text-[0.65rem] text-paper/40">{title}</span>
      </div>
      <div className={`font-mono leading-relaxed text-paper/80 ${big ? "p-6 text-sm" : "p-4 text-[0.68rem] sm:text-xs"}`}>
        {children}
      </div>
    </div>
  );
}

const Tg = ({ children }: { children: ReactNode }) => <span className="text-signal-300">{children}</span>;
const At = ({ children }: { children: ReactNode }) => <span className="text-sky-300">{children}</span>;
const Dim = ({ children }: { children: ReactNode }) => <span className="text-paper/35">{children}</span>;

function XmlVisual({ big }: { big: boolean }) {
  return (
    <div className="relative">
      <Window title="comprobante_01.xml" big={big}>
        <p>
          <Tg>&lt;factura</Tg> <At>id</At>=<Dim>"comprobante"</Dim> <At>version</At>=<Dim>"1.1.0"</Dim>
          <Tg>&gt;</Tg>
        </p>
        <p className="pl-4">
          <Tg>&lt;infoTributaria&gt;</Tg>
        </p>
        <p className="pl-8">
          <Tg>&lt;ambiente&gt;</Tg>2<Tg>&lt;/ambiente&gt;</Tg> <Dim>{"<!-- producción -->"}</Dim>
        </p>
        <p className="pl-8">
          <Tg>&lt;codDoc&gt;</Tg>01<Tg>&lt;/codDoc&gt;</Tg> <Dim>{"<!-- factura -->"}</Dim>
        </p>
        <p className="pl-8">
          <Tg>&lt;claveAcceso&gt;</Tg>0612202601…<Tg>&lt;/claveAcceso&gt;</Tg>
        </p>
        <p className="pl-4">
          <Tg>&lt;/infoTributaria&gt;</Tg>
        </p>
        <p className="pl-4 text-paper/40">…</p>
        <p className="pl-4">
          <Tg>&lt;ds:Signature</Tg> <At>Id</At>=<Dim>"XAdES-BES"</Dim>
          <Tg>&gt;</Tg>
        </p>
        <p>
          <Tg>&lt;/factura&gt;</Tg>
        </p>
      </Window>
      <span className="absolute -bottom-3 right-2 rounded-full bg-emerald-400 px-3 py-1 font-mono text-[0.65rem] font-semibold tracking-wider text-ink shadow-lg sm:right-6">
        AUTORIZADO
      </span>
    </div>
  );
}

function McpVisual({ big }: { big: boolean }) {
  const calls = [
    ["leer_guia", "()", "ok"],
    ["buscar_proyectos", '("sri")', "ok"],
    ["buscar_fotos", '("n8n")', "ok"],
    ["crear_borrador", "({…})", "sin errores"],
    ["publicar_articulo", "()", "deploy ↗"],
  ];
  return (
    <Window title="claude.ai → mcp://blog-jorge-ortega" big={big}>
      <p className="mb-2 text-paper/40">
        <Dim>●</Dim> OAuth · 10 tools
      </p>
      {calls.map(([name, args, result]) => (
        <p key={name} className="flex items-baseline justify-between gap-3">
          <span className="truncate">
            <span className="text-signal">›</span> <span className="text-paper">{name}</span>
            <Dim>{args}</Dim>
          </span>
          <span className="shrink-0 text-emerald-300">{result}</span>
        </p>
      ))}
    </Window>
  );
}

function PipelineVisual({ steps, big }: { steps: string[]; big: boolean }) {
  return (
    <div className={`mx-auto w-full ${big ? "max-w-3xl" : "max-w-lg"}`}>
      <div className="relative flex items-center justify-between gap-2">
        <div aria-hidden className="absolute left-4 right-4 top-1/2 h-px -translate-y-1/2 bg-paper/15">
          <span className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_12px_3px_rgba(255,90,31,.6)] animate-flow-x" />
          <span className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_12px_3px_rgba(255,90,31,.6)] animate-flow-x [animation-delay:1.5s]" />
        </div>
        {steps.map((s, i) => (
          <div
            key={s}
            className={`relative z-10 rounded-lg border bg-ink-900 text-center font-mono text-paper ${
              i === Math.floor(steps.length / 2) ? "border-signal/60 shadow-[0_0_30px_-6px_rgba(255,90,31,.45)]" : "border-paper/15"
            } ${big ? "px-4 py-3 text-sm" : "px-2.5 py-2 text-[0.62rem] sm:text-xs"}`}
          >
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}

const TERMINALS: Record<string, { title: string; lines: ReactNode[] }> = {
  "r2-file-api": {
    title: "zsh — api-r2-cli",
    lines: [
      <>
        <span className="text-signal">$</span> curl -F <span className="text-sky-300">"file=@informe.pdf"</span> \
      </>,
      <span className="pl-4">-H "Authorization: Bearer …" …/upload</span>,
      <Dim>{"{"}</Dim>,
      <span className="pl-4">
        "url": <span className="text-emerald-300">"…/download/a8f3…"</span>,
      </span>,
      <span className="pl-4">
        "expires": <span className="text-emerald-300">"15d"</span>
      </span>,
      <Dim>{"}"}</Dim>,
    ],
  },
  "pdf-catalog": {
    title: "zsh — catalog-pdf-maker",
    lines: [
      <>
        <span className="text-signal">$</span> uvicorn main:app
      </>,
      <Dim>INFO: Application startup complete.</Dim>,
      <>
        POST /catalog <span className="text-sky-300">{'{ layout: "3x2" }'}</span>
      </>,
      <>
        <span className="text-emerald-300">✓</span> cover · products · back cover
      </>,
      <>
        <span className="text-emerald-300">✓</span> catalogo.pdf <Dim>· A4</Dim>
      </>,
    ],
  },
  "wa-catalog": {
    title: "zsh — whatsapp-catalog-uploader",
    lines: [
      <>
        <span className="text-signal">$</span> python main.py productos.json
      </>,
      <Dim>→ opening WhatsApp Business…</Dim>,
      <>
        <span className="text-emerald-300">✓</span> product 1 uploaded
      </>,
      <>
        <span className="text-emerald-300">✓</span> product 2 uploaded
      </>,
      <Dim>…</Dim>,
    ],
  },
};

function TerminalVisual({ id, big }: { id: string; big: boolean }) {
  const term = TERMINALS[id];
  if (!term) return <Monogram title={id} />;
  return (
    <Window title={term.title} big={big}>
      {term.lines.map((line, i) => (
        <p key={i} className="whitespace-pre-wrap break-all">
          {line}
        </p>
      ))}
      <p>
        <span className="text-signal">$</span> <span className="animate-blink">▍</span>
      </p>
    </Window>
  );
}

function Monogram({ title }: { title: string }) {
  const letters = title
    .split(/[\s.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return <p className="display text-center text-[7rem] text-paper/10">{letters}</p>;
}

/** Tiempo que tarda el pulso en ir de un paso al siguiente. */
const FLOW_STEP_MS = 1100;

/**
 * Arquitectura en vertical: al entrar en pantalla, un pulso baja despacio por
 * la línea y el número de cada paso se enciende (y queda encendido) cuando el pulso llega.
 */
export function FlowDiagram({
  steps,
  tone = "dark",
}: {
  steps: { n: string; d?: string }[];
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  /** Centro vertical de cada círculo, medido desde el inicio de la lista. */
  const [centers, setCenters] = useState<number[]>([]);
  const [started, setStarted] = useState(false);
  /** Pasos encendidos (0 = ninguno). */
  const [lit, setLit] = useState(0);

  // Medir los círculos (y volver a medir si cambia el ancho y el texto salta de línea).
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const top = list.getBoundingClientRect().top;
      setCenters(
        nodeRefs.current.slice(0, steps.length).map((node) => {
          const r = node?.getBoundingClientRect();
          return r ? r.top - top + r.height / 2 : 0;
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [steps.length]);

  // Empieza cuando el diagrama entra en pantalla.
  useEffect(() => {
    const list = listRef.current;
    if (!list || started) return;
    if (typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(list);
    return () => io.disconnect();
  }, [started]);

  // Enciende un paso cada FLOW_STEP_MS, justo cuando llega el pulso.
  useEffect(() => {
    if (!started) return;
    if (reduced) {
      setLit(steps.length);
      return;
    }
    let count = 1;
    setLit(count);
    const id = window.setInterval(() => {
      count += 1;
      setLit(count);
      if (count >= steps.length) window.clearInterval(id);
    }, FLOW_STEP_MS);
    return () => window.clearInterval(id);
  }, [started, reduced, steps.length]);

  const last = steps.length - 1;
  const ready = centers.length === steps.length && last >= 0;
  /** El pulso va hacia el siguiente paso por encender; al final se queda en el último. */
  const target = Math.min(lit, last);
  const dotY = ready ? centers[target]! : 0;
  const lineTop = ready ? centers[0]! : 0;
  const moving = started && !reduced && lit < steps.length;
  const transition = reduced ? "none" : `transform ${FLOW_STEP_MS}ms linear, opacity 600ms ease`;

  return (
    <ol ref={listRef} className="relative">
      <div aria-hidden className={`absolute bottom-6 left-[1.1rem] top-6 w-px ${dark ? "bg-paper/15" : "bg-ink/15"}`} />
      {ready && (
        <div aria-hidden className="pointer-events-none absolute left-[1.1rem] top-0 w-px">
          {/* Tramo ya recorrido: la línea se aclara detrás del pulso. */}
          <span
            className={`absolute left-0 top-0 h-px w-px origin-top ${dark ? "bg-paper/45" : "bg-ink/40"}`}
            style={{
              transform: `translateY(${lineTop}px) scaleY(${started ? Math.max(dotY - lineTop, 0) : 0})`,
              transition: reduced ? "none" : `transform ${FLOW_STEP_MS}ms linear`,
            }}
          />
          <span
            className="absolute -left-[2.5px] -top-[3px] h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_14px_3px_rgba(255,90,31,.55)]"
            style={{ transform: `translateY(${dotY}px)`, opacity: moving ? 1 : 0, transition }}
          />
        </div>
      )}
      {steps.map((s, i) => {
        const on = i < lit; // encendido: solo el número se pone naranja
        return (
          <li key={s.n + i} className="relative flex gap-5 py-2">
            <span
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              className={`relative z-10 mt-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[0.65rem] transition-colors duration-500 ${
                dark ? "border-paper/20 bg-ink" : "border-ink/20 bg-paper"
              } ${on ? "text-signal" : dark ? "text-paper/60" : "text-ink/60"}`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div
              className={`flex-1 rounded-xl border px-5 py-3.5 ${
                dark ? "border-paper/10 bg-ink-800/80" : "border-ink/10 bg-paper-50"
              }`}
            >
              <p className="font-medium tracking-tight">{s.n}</p>
              {s.d && <p className={`mt-0.5 text-sm ${dark ? "text-paper/55" : "text-ink/60"}`}>{s.d}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
