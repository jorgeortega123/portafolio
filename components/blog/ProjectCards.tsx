import { Link } from "react-router";
import { portfolioSummary } from "@/lib/portfolio";
import BlogImage from "./BlogImage";

type Item = ReturnType<typeof portfolioSummary>["trabajos"][number] & { kind: string };

export function findProjects(slugs: string[]): Item[] {
  const { trabajos, proyectos } = portfolioSummary();
  const all: Item[] = [
    ...trabajos.map((t) => ({ ...t, kind: "Trabajo" })),
    ...proyectos.map((p) => ({ ...p, kind: "Proyecto" })),
  ];
  return slugs.map((s) => all.find((i) => i.slug === s)).filter((i): i is Item => !!i);
}

/** Tarjetas de proyectos/trabajos del portafolio (equivalen a los "productos del catálogo"). */
export default function ProjectCards({ slugs, compact }: { slugs: string[]; compact?: boolean }) {
  const items = findProjects(slugs);
  if (!items.length) return null;
  return (
    <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
      {items.map((item) => (
        <Link
          key={item.slug}
          to={item.url}
          className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-md"
        >
          <div className="aspect-[16/10] overflow-hidden bg-paper-200">
            {item.img ? (
              <BlogImage
                src={item.img}
                alt={`Captura del proyecto ${item.title}`}
                sizes="(min-width: 1024px) 340px, 100vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div aria-hidden className="flex h-full w-full items-end bg-ink p-5">
                <span className="display text-3xl text-paper/80">{item.title}</span>
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1.5 p-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-signal-600">{item.kind}</span>
            <span className="text-base font-bold text-ink group-hover:text-signal-600">{item.title}</span>
            <span className="line-clamp-3 text-sm leading-relaxed text-ink/65">{item.description}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
