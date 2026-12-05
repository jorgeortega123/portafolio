import type { MetaFunction } from "react-router";
import { useLocation, useParams } from "react-router";
import ProjectDetailPage from "@/components/ProjectDetailPage";
import NotFoundPage from "@/components/NotFoundPage";
import { localeForPath } from "@/lib/i18n";
import { alternatesFor, findItem } from "@/lib/portfolio";
import { portfolioItemJsonLd, seoMeta } from "@/lib/seo";

export const meta: MetaFunction = ({ params, location }) => {
  const locale = localeForPath(location.pathname);
  const trabajo = findItem("trabajos", locale, params.slug ?? "");
  if (!trabajo) return [{ title: "404 | Jorge Ortega" }, { name: "robots", content: "noindex" }];
  return seoMeta({
    title: `${trabajo.title} | Jorge Ortega`,
    description: trabajo.description,
    path: location.pathname,
    locale,
    alternates: alternatesFor("trabajos", locale, params.slug!),
    image: trabajo.img,
    imageAlt: trabajo.title,
    jsonLd: portfolioItemJsonLd({
      name: trabajo.title,
      description: trabajo.description,
      path: location.pathname,
      image: trabajo.img,
      locale,
      tags: trabajo.tags,
    }),
  });
};

export default function TrabajoPage() {
  const { slug = "" } = useParams();
  const { pathname } = useLocation();
  const trabajo = findItem("trabajos", localeForPath(pathname), slug);
  if (!trabajo) return <NotFoundPage />;
  return (
    <ProjectDetailPage
      title={trabajo.title}
      subtitle={trabajo.sub}
      description={trabajo.description}
      tags={trabajo.tags}
      img={trabajo.img}
      web={trabajo.link}
      update={trabajo.update}
    />
  );
}
