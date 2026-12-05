import type { MetaFunction } from "react-router";
import { useLocation, useParams } from "react-router";
import ProjectDetailPage from "@/components/ProjectDetailPage";
import NotFoundPage from "@/components/NotFoundPage";
import { localeForPath } from "@/lib/i18n";
import { alternatesFor, findItem } from "@/lib/portfolio";
import { portfolioItemJsonLd, seoMeta } from "@/lib/seo";

export const meta: MetaFunction = ({ params, location }) => {
  const locale = localeForPath(location.pathname);
  const proyecto = findItem("proyects", locale, params.slug ?? "");
  if (!proyecto) return [{ title: "404 | Jorge Ortega" }, { name: "robots", content: "noindex" }];
  return seoMeta({
    title: `${proyecto.title} | Jorge Ortega`,
    description: proyecto.about,
    path: location.pathname,
    locale,
    alternates: alternatesFor("proyects", locale, params.slug!),
    image: proyecto.img,
    imageAlt: proyecto.title,
    jsonLd: portfolioItemJsonLd({
      name: proyecto.title,
      description: proyecto.about,
      path: location.pathname,
      image: proyecto.img,
      locale,
      tags: proyecto.tags,
    }),
  });
};

export default function ProyectoPage() {
  const { slug = "" } = useParams();
  const { pathname } = useLocation();
  const proyecto = findItem("proyects", localeForPath(pathname), slug);
  if (!proyecto) return <NotFoundPage />;
  return (
    <ProjectDetailPage
      title={proyecto.title}
      description={proyecto.about}
      tags={proyecto.tags}
      img={proyecto.img}
      web={proyecto.web}
      repo={proyecto.repo}
    />
  );
}
