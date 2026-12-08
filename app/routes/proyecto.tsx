import type { MetaFunction } from "react-router";
import { useLocation, useParams } from "react-router";
import ProjectDetailPage from "@/components/ProjectDetailPage";
import NotFoundPage from "@/components/NotFoundPage";
import { localeForPath } from "@/lib/i18n";
import { alternatesFor, findItem, itemPath, sectionItems } from "@/lib/portfolio";
import { DEFAULT_OG_IMAGE, pageTitle, portfolioItemJsonLd, seoMeta } from "@/lib/seo";

export const meta: MetaFunction = ({ params, location }) => {
  const locale = localeForPath(location.pathname);
  const proyecto = findItem("proyects", locale, params.slug ?? "");
  if (!proyecto) return [{ title: "404 | Jorge Ortega" }, { name: "robots", content: "noindex" }];
  const description = proyecto.summary || proyecto.about;
  return seoMeta({
    title: pageTitle(proyecto.title, locale),
    description,
    path: location.pathname,
    locale,
    alternates: alternatesFor("proyects", locale, params.slug!),
    image: proyecto.img || undefined,
    imageAlt: proyecto.title,
    keywords: proyecto.tags.join(", "),
    jsonLd: portfolioItemJsonLd({
      name: proyecto.title,
      description: proyecto.about,
      path: location.pathname,
      image: proyecto.img || DEFAULT_OG_IMAGE,
      locale,
      tags: proyecto.tags,
    }),
  });
};

export default function ProyectoPage() {
  const { slug = "" } = useParams();
  const { pathname } = useLocation();
  const locale = localeForPath(pathname);
  const proyecto = findItem("proyects", locale, slug);
  if (!proyecto) return <NotFoundPage />;

  // "Siguiente": el próximo proyecto del mismo grupo (o del siguiente).
  const all = sectionItems("proyects", locale);
  const next = all[(all.indexOf(proyecto) + 1) % all.length];

  return (
    <ProjectDetailPage
      key={proyecto.id}
      kind={proyecto.kind}
      id={proyecto.id}
      title={proyecto.title}
      summary={proyecto.summary}
      about={proyecto.about}
      tags={proyecto.tags}
      img={proyecto.img}
      visual={proyecto.visual}
      flow={proyecto.flow}
      highlights={proyecto.highlights}
      web={proyecto.web}
      repo={proyecto.repo}
      role={proyecto.role}
      period={proyecto.year}
      status={proyecto.status}
      next={next && next !== proyecto ? { title: next.title, href: itemPath("proyects", locale, next.title) } : undefined}
    />
  );
}
