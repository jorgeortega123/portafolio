import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "use-intl";
import { useChatAction } from "@/context/ChatActionContext";
import { dataPage } from "@/context/dataPage";
import { enviarDatosFormulario, NAME_PATTERN, type DatosFormulario, type RespuestaFormulario } from "@/db/ServerBack4app";
import {
  ArrowUpRight,
  CheckIcon,
  Container,
  CopyIcon,
  EmTitle,
  GithubIcon,
  LinkedinIcon,
  Spinner,
  useCopy,
  useQuitoTime,
} from "@/components/site/ui";

function ContactForm() {
  const t = useTranslations("contact");
  const [result, setResult] = useState<RespuestaFormulario>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DatosFormulario>();

  const onSubmit = async (data: DatosFormulario) => {
    const response = await enviarDatosFormulario(data);
    setResult(response);
    if (response.success) reset();
  };

  const field =
    "w-full rounded-xl border bg-ink-800 px-4 py-3 text-paper placeholder:text-paper/30 transition-colors focus:border-signal focus:outline-none";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-[1.4rem] bg-ink p-7 text-paper shadow-2xl shadow-ink/30 sm:p-9">
      <p className="text-xl font-semibold tracking-tight">{t("formTitle")}</p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="eyebrow mb-2 block text-paper/50">
            {t("form.name.label")}
          </label>
          <input
            id="name"
            autoComplete="name"
            placeholder={t("form.name.placeholder")}
            aria-invalid={!!errors.name}
            className={`${field} ${errors.name ? "border-signal" : "border-paper/10"}`}
            {...register("name", {
              required: t("form.name.required"),
              pattern: { value: NAME_PATTERN, message: t("form.name.invalid") },
            })}
          />
          {errors.name && <p className="mt-1.5 text-xs text-signal-300">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="eyebrow mb-2 block text-paper/50">
            {t("form.email.label")}
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={t("form.email.placeholder")}
            aria-invalid={!!errors.email}
            className={`${field} ${errors.email ? "border-signal" : "border-paper/10"}`}
            {...register("email", {
              required: t("form.email.required"),
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("form.email.invalid") },
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-signal-300">{errors.email.message}</p>}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="message" className="eyebrow mb-2 block text-paper/50">
          {t("form.message.label")}
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder={t("form.message.placeholder")}
          aria-invalid={!!errors.message}
          className={`${field} resize-none ${errors.message ? "border-signal" : "border-paper/10"}`}
          {...register("message", {
            required: t("form.message.required"),
            validate: (value) => value.trim().split(/\s+/).length >= 3 || t("form.message.tooShort"),
          })}
        />
        {errors.message && <p className="mt-1.5 text-xs text-signal-300">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="group mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-signal px-6 py-3.5 font-medium text-ink transition-colors hover:bg-paper disabled:opacity-60"
      >
        {isSubmitting ? <Spinner size={16} /> : <ArrowUpRight size={18} />}
        {isSubmitting ? t("form.sending") : t("form.submit")}
      </button>

      <div aria-live="polite">
        {result?.success && (
          <p className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
            <strong className="font-semibold">{t("form.success.title")}</strong> {t("form.success.description")}
          </p>
        )}
        {result && !result.success && (
          <p className="mt-5 rounded-xl border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-signal-300">{result.message}</p>
        )}
      </div>
    </form>
  );
}

export default function Contact() {
  const t = useTranslations("contact");
  const { setScrollToContact } = useChatAction();
  const { copied, copy } = useCopy();
  const time = useQuitoTime();

  // El chatbot lleva aquí al usuario cuando quiere contactar.
  useEffect(() => {
    setScrollToContact(() => {
      document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
    });
  }, [setScrollToContact]);

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="relative overflow-hidden bg-signal text-ink">
      <Container className="py-24 lg:py-32">
        <p className="eyebrow flex items-center gap-3 text-ink/60">
          <span>06</span>
          <span aria-hidden className="h-px w-8 bg-ink/30" />
          <span>{t("label")}</span>
        </p>
        <h2 id="contacto-title" className="display mt-8 text-[clamp(3rem,9vw,8.6rem)]">
          <EmTitle start={t("titleStart")} em={t("titleEm")} end={t("titleEnd")} />
        </h2>

        <div className="mt-16 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="max-w-lg text-lg leading-relaxed text-ink/80">{t("text")}</p>

            <p className="eyebrow mt-12 text-ink/55">{t("emailLabel")}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${dataPage.email}`}
                className="link-underline break-all text-[clamp(1.7rem,3.6vw,2.8rem)] font-semibold tracking-tight"
              >
                {dataPage.email}
              </a>
              <button
                type="button"
                onClick={() => copy(dataPage.email)}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/30 px-3 py-1.5 font-mono text-xs transition-colors hover:bg-ink hover:text-signal"
              >
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                {copied ? t("copied") : t("copy")}
              </button>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-ink/20 pt-6">
              <div>
                <dt className="eyebrow text-ink/55">{t("location")}</dt>
                <dd className="mt-1.5 font-mono text-sm">0°13′S 78°31′W</dd>
              </div>
              <div>
                <dt className="eyebrow text-ink/55">{t("localTime")}</dt>
                <dd className="mt-1.5 font-mono text-sm">{time || "—"} · UTC−5</dd>
              </div>
            </dl>

            <p className="eyebrow mt-12 text-ink/55">{t("elsewhere")}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={dataPage.social.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm text-paper transition-colors hover:bg-ink-700"
              >
                <GithubIcon size={16} /> GitHub
              </a>
              <a
                href={dataPage.social.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm text-paper transition-colors hover:bg-ink-700"
              >
                <LinkedinIcon size={16} /> LinkedIn
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
