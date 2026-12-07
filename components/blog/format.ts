export const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "America/Guayaquil" }).format(new Date(iso))
    : "";
