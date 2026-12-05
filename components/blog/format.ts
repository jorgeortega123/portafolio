import { dataPage } from "@/context/dataPage";

export const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "America/Guayaquil" }).format(new Date(iso))
    : "";

/** Número de WhatsApp en formato internacional (096 271 6235 -> 593962716235). */
export const whatsappNumber = () => `593${dataPage.telefono.replace(/\D/g, "").replace(/^0/, "")}`;

export const whatsappUrl = (text: string) =>
  `https://wa.me/${whatsappNumber()}?text=${encodeURIComponent(text)}`;
