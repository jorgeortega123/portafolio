import type { ValidationReport } from "@/lib/blog/types";

export default function ReportPanel({ report }: { report: ValidationReport }) {
  return (
    <div className="space-y-4 text-sm">
      <p className={`rounded-xl px-4 py-3 font-semibold ${report.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
        {report.ok ? "Sin errores: se puede publicar." : `${report.errors.length} error(es): corrígelos antes de publicar.`}
      </p>
      <dl className="grid grid-cols-2 gap-2 text-gray-700 sm:grid-cols-5">
        {[
          ["Palabras", report.stats.words],
          ["Secciones", report.stats.sections],
          ["Fotos", report.stats.photos],
          ["Enlaces internos", report.stats.internalLinks],
          ["Proyectos", report.stats.projects],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-gray-50 px-3 py-2">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {report.errors.length > 0 && (
        <div>
          <p className="font-semibold text-red-700">Errores</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-red-700">
            {report.errors.map((e, i) => (
              <li key={i}>{e.message}</li>
            ))}
          </ul>
        </div>
      )}
      {report.warnings.length > 0 && (
        <div>
          <p className="font-semibold text-amber-700">Sugerencias</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-amber-800">
            {report.warnings.map((w, i) => (
              <li key={i}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
