import type { MetaFunction } from "react-router";
import NotFoundPage from "@/components/NotFoundPage";
import { localeForPath, MESSAGES } from "@/lib/i18n";

export const meta: MetaFunction = ({ location }) => {
  const locale = localeForPath(location.pathname);
  return [
    { title: `${MESSAGES[locale].notFound.title} | Jorge Ortega` },
    { name: "robots", content: "noindex" },
  ];
};

export default function NotFound() {
  return <NotFoundPage />;
}
