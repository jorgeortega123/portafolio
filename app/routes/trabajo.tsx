import type { MetaFunction } from "react-router";
import { useLocation, useParams } from "react-router";
import ProjectDetailPage from "@/components/ProjectDetailPage";
import NotFoundPage from "@/components/NotFoundPage";
import { localeForPath } from "@/lib/i18n";
import { alternatesFor, findItem, itemPath, sectionItems } from "@/lib/portfolio";
import { pageTitle, portfolioItemJsonLd, seoMeta } from "@/lib/seo";

export const meta: MetaFunction = ({ params, location }) => {
  const locale = localeForPath(location.pathname);
  const trabajo = findItem("trabajos", locale, params.slug ?? "");
  if (!trabajo) return [{ title: "404 | Jorge Ortega" }, { name: "robots", content: "noindex" }];
  return seoMeta({
    title: pageTitle(trabajo.title, locale),
    description: trabajo.description,
    path: location.pathname,
    locale,
    alternates: alternatesFor("trabajos", locale, params.slug!),
    image: trabajo.img,
    imageAlt: trabajo.title,
    keywords: trabajo.tags.join(", "),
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
  const locale = localeForPath(pathname);
  const trabajo = findItem("trabajos", locale, slug);
  if (!trabajo) return <NotFoundPage />;

  const all = sectionItems("trabajos", locale);
  const next = all[(all.indexOf(trabajo) + 1) % all.length];

  return (
    <ProjectDetailPage
      key={trabajo.id}
      kind="client"
      id={trabajo.id}
      title={trabajo.title}
      summary={trabajo.sub}
      about={trabajo.description}
      tags={trabajo.tags}
      img={trabajo.img}
      highlights={trabajo.highlights}
      web={trabajo.link}
      role={trabajo.role}
      period={trabajo.period}
      update={trabajo.update}
      next={next && next !== trabajo ? { title: next.title, href: itemPath("trabajos", locale, next.title) } : undefined}
    />
  );
}
