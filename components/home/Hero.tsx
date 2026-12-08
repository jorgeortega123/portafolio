import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";
import { addToast } from "@heroui/react";
import { useChatAction } from "@/context/ChatActionContext";
import { dataPage } from "@/context/dataPage";
import Typewriter from "./Typewriter";
import { useRaw } from "@/components/site/content";
import {
  ArrowDown,
  CheckIcon,
  Container,
  CopyIcon,
  EmTitle,
  GithubIcon,
  LinkedinIcon,
  MailIcon,
  ResetIcon,
  SparkIcon,
  Spinner,
  useCopy,
} from "@/components/site/ui";

const GENERATOR_URL = "https://ai.jorge.it.com/imagen-generator/v2/generate";
/** Fondo por defecto: lo generó la misma IA con el prompt "un gato enojado mirando la torre de Pisa". */
export const DEFAULT_BACKGROUND =
  "https://images.llampukaq.com/v1/images?url=https://jandrea-backend.llampukaq.workers.dev/images/image/050dedab-59ba-4420-8259-694163800446&output=webp&w=1950&q=90";

type Layer = { key: number; url: string };

/** Descarga la imagen antes de mostrarla para que el cambio sea un fundido limpio. */
const preload = (url: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = url;
  });

export default function Hero() {
  const t = useTranslations("hero");
  const tLimit = useTranslations("disclaimers.image-generator");
  const locale = useLocale();
  const services = useRaw<string[]>("hero.services");
  const suggestions = useRaw<string[]>("hero.bg.suggestions");
  const { setGenerateBackground } = useChatAction();
  const { copied, copy } = useCopy();

  const [layers, setLayers] = useState<Layer[]>([{ key: 0, url: DEFAULT_BACKGROUND }]);
  /** Prompt del fondo visible; null = el fondo por defecto. */
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const showBackground = useCallback((url: string, label: string | null) => {
    setLayers((prev) => [...prev.slice(-1), { key: Date.now(), url }]);
    setActivePrompt(label);
  }, []);

  /** Mensaje del límite de uso (429) según cuándo se restablece. */
  const resetMessage = useCallback(
    (resetAt?: string) => {
      if (!resetAt) return tLimit("default");
      const reset = new Date(resetAt);
      const now = new Date();
      const time = reset.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      if (reset.toDateString() === now.toDateString()) return `${tLimit("description")} ${time}`;
      if (reset.toDateString() === new Date(now.getTime() + 86_400_000).toDateString()) {
        return `${tLimit("tomorrow")} ${time}`;
      }
      const date = reset.toLocaleDateString(locale, { day: "numeric", month: "long" });
      return `${tLimit("later")} ${date} ${tLimit("at")} ${time}`.replace(/\s+/g, " ");
    },
    [locale, tLimit],
  );

  /** Genera un fondo con IA a partir de un prompt. También lo usa el chatbot. */
  const generateBackground = useCallback(
    async (text: string): Promise<string | null> => {
      setPending(text);
      setError(null);
      try {
        const response = await fetch(GENERATOR_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: text, width: 1920, height: 1080 }),
        });

        if (response.status === 429) {
          const data = (await response.json().catch(() => ({}))) as { resetAt?: string };
          addToast({ title: tLimit("title"), description: resetMessage(data.resetAt), color: "danger" });
          return null;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = (await response.json()) as { image?: string };
        if (!result.image) return null;
        await preload(result.image);
        showBackground(result.image, text);
        return result.image;
      } catch (err) {
        console.error("Error generating background:", err);
        setError(t("bg.error"));
        return null;
      } finally {
        setPending(null);
      }
    },
    [resetMessage, showBackground, t, tLimit],
  );

  // El chatbot puede cambiar el fondo ("pon un fondo de…"): se le pasa siempre la versión actual.
  const generateRef = useRef(generateBackground);
  generateRef.current = generateBackground;
  useEffect(() => {
    setGenerateBackground((text: string) => generateRef.current(text));
  }, [setGenerateBackground]);

  const run = (text: string) => {
    const clean = text.trim();
    if (!clean || pending) return;
    setPrompt("");
    void generateBackground(clean);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(prompt);
  };

  const generating = pending !== null;
  const caption = pending ?? activePrompt ?? t("bg.defaultPrompt");

  return (
    <section id="inicio" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      {/* Fondo generado por IA (con fundido entre imágenes) */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {layers.map((layer, i) => (
          <div
            key={layer.key}
            className={`absolute inset-0 bg-cover bg-center md:bg-fixed ${i > 0 ? "animate-fade-in opacity-0" : ""}`}
            style={{ backgroundImage: `url("${layer.url}")` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent" />
        <div className="grain absolute inset-0 overflow-hidden" />
      </div>

      {/* Redes en vertical */}
      <div className="absolute left-5 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-5 text-paper/60 2xl:flex">
        <a href={dataPage.social.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-paper">
          <GithubIcon size={17} />
        </a>
        <a href={dataPage.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-paper">
          <LinkedinIcon size={17} />
        </a>
        <a href={`mailto:${dataPage.email}`} aria-label={dataPage.email} className="hover:text-paper">
          <MailIcon size={18} />
        </a>
        <span aria-hidden className="h-16 w-px bg-paper/25" />
        <span aria-hidden className="font-mono text-[0.6rem] tracking-[0.25em] text-paper/40 [writing-mode:vertical-rl]">
          0°13′S · 78°31′W
        </span>
      </div>

      <Container className="flex flex-1 flex-col justify-end pb-12 pt-32 lg:pb-16">
        {/* El rol y la ciudad van dentro del <h1>: es lo primero que lee Google ("programador en Quito"). */}
        <h1>
          <span className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-paper/70">
            <span className="text-signal">{t("eyebrow")}</span>
            <span aria-hidden className="h-px w-6 bg-paper/30" />
            <span>{t("place")}</span>
            <span className="sr-only">—</span>
          </span>
          <span className="display mt-6 block max-w-[18ch] text-balance text-[clamp(2.7rem,7.2vw,7rem)]">
            <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
          </span>
        </h1>

        <p className="mt-8 min-h-[3em] max-w-2xl font-mono text-sm text-paper/85 sm:min-h-[1.5em] sm:text-base">
          <span className="text-paper/45">{t("typedLabel")} — </span>
          <Typewriter words={services} />
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="#caso"
            className="group inline-flex items-center gap-2 rounded-full bg-signal px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-paper"
          >
            {t("ctaCase")}
            <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={() => copy(dataPage.email)}
            className="inline-flex items-center gap-2.5 rounded-full border border-paper/25 bg-ink/20 px-5 py-3.5 text-sm backdrop-blur-sm transition-colors hover:border-paper/60"
          >
            {copied ? <CheckIcon size={16} className="text-emerald-300" /> : <CopyIcon size={16} />}
            <span>{copied ? t("copied") : dataPage.email}</span>
          </button>
        </div>
      </Container>

      {/* Consola del fondo generativo */}
      <div className="relative border-t border-paper/15 bg-ink/45 backdrop-blur-md">
        {generating && (
          <div aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden">
            <div className="h-full w-1/4 animate-loading bg-signal" />
          </div>
        )}
        <Container className="grid gap-5 py-5 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <p className="eyebrow flex flex-wrap items-center gap-x-2 text-paper/50">
              <SparkIcon size={13} className="text-signal" />
              {t("bg.label")}
              <span className="hidden normal-case tracking-normal text-paper/30 sm:inline">· {t("bg.engine")}</span>
            </p>
            <p aria-live="polite" className={`mt-2 truncate font-hand text-2xl text-paper/90 ${generating ? "animate-pulse" : ""}`}>
              «{caption}»
            </p>
          </div>

          <form onSubmit={onSubmit} className="min-w-0 lg:col-span-7">
            <label htmlFor="bg-prompt" className="mb-2 block text-xs text-paper/55">
              {t("bg.try")}
            </label>
            <div className="flex items-center gap-1.5 rounded-full border border-paper/20 bg-ink/60 p-1.5 pl-5 transition-colors focus-within:border-signal">
              <input
                id="bg-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setPrompt("")}
                placeholder={t("bg.placeholder")}
                maxLength={300}
                autoComplete="off"
                disabled={generating}
                className="min-w-0 flex-1 bg-transparent text-sm text-paper placeholder:text-paper/35 focus:outline-none disabled:opacity-60"
              />
              {activePrompt !== null && !generating && (
                <button
                  type="button"
                  onClick={() => showBackground(DEFAULT_BACKGROUND, null)}
                  aria-label={t("bg.reset")}
                  title={t("bg.reset")}
                  className="rounded-full p-2 text-paper/60 hover:text-paper"
                >
                  <ResetIcon size={16} />
                </button>
              )}
              <button
                type="submit"
                disabled={!prompt.trim() || generating}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper"
              >
                {generating ? <Spinner size={14} /> : <SparkIcon size={14} />}
                {generating ? t("bg.generating") : t("bg.button")}
              </button>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={generating}
                  onClick={() => run(s)}
                  className="shrink-0 rounded-full border border-paper/15 px-3 py-1.5 text-xs text-paper/65 transition-colors hover:border-paper/40 hover:text-paper disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
            {error && (
              <p role="status" className="mt-2 text-xs text-signal-300">
                {error}
              </p>
            )}
          </form>
        </Container>
      </div>
    </section>
  );
}
