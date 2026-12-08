import { useTranslations } from "use-intl";

const STACK = [
  "LangGraph",
  "FastAPI",
  "n8n",
  "ERPNext",
  "MCP",
  "Docker",
  "GitHub Actions",
  "Traefik",
  "Dokploy",
  "Cloudflare Workers",
  "TypeScript",
  "Python",
  "React",
  "Hono",
  "PostgreSQL",
  "OpenRouter",
  "WhatsApp Business API",
];

/** Franja tipográfica con el stack, en bucle. Se pausa al pasar el cursor. */
export default function StackMarquee() {
  const t = useTranslations("stack");
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {STACK.map((name, i) => (
        <li key={name} className="flex items-center">
          <span className={`px-6 text-[clamp(1.6rem,3.2vw,2.8rem)] tracking-tight ${i % 3 === 1 ? "font-hand text-paper/90" : "font-medium text-paper/75"}`}>
            {name}
          </span>
          <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-signal" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="border-y border-paper/10 bg-ink py-6">
      <p className="sr-only">
        {t("label")}: {STACK.join(", ")}
      </p>
      <div className="mask-fade-x group flex overflow-hidden" aria-hidden>
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
          {row()}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
