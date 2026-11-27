import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icons } from "@llampukaq/icons";
import { Proyecto } from "@/interface/main";
import { slugify } from "@/hooks/slugify";
import Img from "../html/Img";
import { ProjectActions, useProjectLabels } from "../ProyectosPersonales";

/**
 * Proyectos del colegio, plegados por defecto. Se usa <details> para que el
 * contenido siga en el HTML (indexable) aunque esté cerrado.
 */
export default function EarlyProjects() {
  const t = useTranslations("personalProjects.early");
  const tRoot = useTranslations("");
  const labels = useProjectLabels();
  const [open, setOpen] = useState(false);
  const proyects = ((tRoot.raw("proyects") || []) as Proyecto[]).filter(
    (p) => p.early,
  );
  if (!proyects.length) return null;

  return (
    <section id="early-projects" className="bg-[#111827] px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1400px]">
        <details
          className="group rounded-2xl border border-gray-700/50 bg-gray-900/60"
          onToggle={(e) => setOpen(e.currentTarget.open)}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-2xl p-6 transition-colors hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
            <div>
              <h2 className="text-xl font-semibold text-white lg:text-2xl">
                {t("title")}
              </h2>
              <p className="thin-texto mt-1 max-w-[720px] text-sm text-gray-400 lg:text-base">
                {t("description")}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-gray-100">
              <span className="hidden sm:inline">
                {open ? t("hide") : `${t("show")} (${proyects.length})`}
              </span>
              <Icons
                icon="IconChevronDown"
                size={18}
                className="stroke-gray-100 transition-transform duration-300 group-open:rotate-180"
              />
            </span>
          </summary>

          <div className="grid gap-4 border-t border-gray-700/50 p-6 sm:grid-cols-2 xl:grid-cols-4">
            {proyects.map((item) => (
              <article
                key={item.title}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-700/40 bg-gray-950/40"
              >
                {item.img && (
                  <Img
                    link
                    width="600"
                    src={item.img}
                    alt={item.title}
                    className="h-36 w-full object-cover object-top"
                  />
                )}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <Link
                    href={`/proyecto/${slugify(item.title)}`}
                    className="text-lg font-semibold text-white hover:text-emerald-300"
                  >
                    <h3>{item.title}</h3>
                  </Link>
                  <div
                    className="thin-texto line-clamp-3 text-[13px] leading-relaxed text-gray-400"
                    dangerouslySetInnerHTML={{ __html: item.about }}
                  />
                  <div className="mt-auto">
                    <ProjectActions item={item} labels={labels} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
