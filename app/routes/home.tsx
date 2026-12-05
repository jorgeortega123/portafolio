import type { MetaFunction } from "react-router";
import Hero from "@/components/Hero";
import About from "@/components/About/About";
import TarjetasNew from "@/components/Tarjetas/Tarjetas";
import Testimonials from "@/components/proyectos/ProyectoContainer";
import ProyectosPersonales from "@/components/ProyectosPersonales";
import ContactFormNew from "@/components/contact/Contacto";
import Timeline from "@/components/Timeline/Timeline";
import { dataPage } from "@/context/dataPage";
import { LOCALES, localeForPath, localizePath } from "@/lib/i18n";
import { personJsonLd, seoMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const meta: MetaFunction = ({ location }) => {
  const locale = localeForPath(location.pathname);
  return seoMeta({
    title: `${dataPage.nombre} | Inicio`,
    description:
      "Conoce más acerca del mejor desarrollador Full Stack en Quito. Mira sus proyectos y conoce su trabajo dentro del mundo de la informática.",
    path: localizePath("/", locale),
    locale,
    alternates: Object.fromEntries(LOCALES.map((l) => [l, localizePath("/", l)])),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: dataPage.nombre,
        url: absoluteUrl("/"),
        inLanguage: locale,
      },
      { "@context": "https://schema.org", ...personJsonLd() },
    ],
  });
};

export default function Home() {
  return (
    <>
      <div className="bg-white">
        <Hero />
        <div className="relative">
          <div className="relative z-10 px-0 pt-5 lg:px-12 lg:py-12 2xl:px-0">
            <div id="me">
              <About />
            </div>
            {/* <div id="about">
              <Experience />
            </div> */}
          </div>
          <div id="timeline" className="relative z-10">
            <Timeline title="Mi Trayectoria" />
          </div>
        </div>
        <div id="tarjetas">
          <TarjetasNew />
        </div>
        <Testimonials />
        <ProyectosPersonales />
        <div className=" bg-[#efefef]" id="contacto">
          <ContactFormNew />
        </div>
      </div>
    </>
  );
}
