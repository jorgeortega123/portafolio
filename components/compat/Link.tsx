import { forwardRef, type AnchorHTMLAttributes } from "react";
import { Link as RouterLink } from "react-router";
import { useLocale } from "use-intl";
import { localizePath, type Locale } from "@/lib/i18n";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

const EXTERNAL = /^([a-z][a-z0-9+.-]*:|\/\/|#)/i;

/**
 * Reemplazo de next/link: misma API (`href`) y el mismo prefijo de idioma
 * automático para las rutas internas. Los enlaces externos, mailto: y #ancla
 * se pintan como <a> normales.
 */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, children, ...rest }, ref) {
  const locale = useLocale() as Locale;
  if (EXTERNAL.test(href)) {
    return (
      <a ref={ref} href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <RouterLink ref={ref} to={localizePath(href, locale)} {...rest}>
      {children}
    </RouterLink>
  );
});

export default Link;
