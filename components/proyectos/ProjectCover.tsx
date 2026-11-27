import React from "react";

/**
 * Portada tipográfica para proyectos sin captura (p. ej. proyectos privados):
 * retícula de puntos + brillo esmeralda + monograma del título.
 */
export default function ProjectCover({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) {
  const monogram = title
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div
      aria-hidden
      className={`relative overflow-hidden bg-[#0f1117] ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
      <span className="fondo-bold absolute right-6 top-4 select-none text-[7rem] leading-none text-white/[0.06] lg:text-[9rem]">
        {monogram}
      </span>
    </div>
  );
}
