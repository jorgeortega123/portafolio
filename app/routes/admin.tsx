import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { MetaFunction } from "react-router";
import { Link } from "react-router";
import AdminLogin from "@/components/admin/AdminLogin";
import BlogHeader, { BlogPage } from "@/components/blog/BlogHeader";
import { formatDate } from "@/components/blog/format";
import {
  adminApi,
  AuthError,
  clearAdminKey,
  getAdminKey,
  type AdminArticleRow,
  type AdminPhoto,
} from "@/lib/blog/admin-api";
import { processPhoto } from "@/lib/blog/image-processing";

export const meta: MetaFunction = () => [
  { title: "Panel | Jorge Ortega" },
  { name: "robots", content: "noindex, nofollow" },
];

const btn = "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40";

function ArticlesTab({ onAuthError }: { onAuthError: () => void }) {
  const [rows, setRows] = useState<AdminArticleRow[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRows((await adminApi.listArticles()).articles);
    } catch (error) {
      if (error instanceof AuthError) onAuthError();
      else setMessage((error as Error).message);
    }
  }, [onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (id: string, label: string, fn: () => Promise<{ deploy?: { message: string } }>) => {
    setBusy(id);
    setMessage(null);
    try {
      const res = await fn();
      setMessage(`${label}. ${res.deploy?.message ?? ""}`.trim());
      await load();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-gray-900">Artículos</h2>
        <button
          type="button"
          className={`${btn} border-gray-300`}
          disabled={busy === "rebuild"}
          onClick={() => run("rebuild", "Regeneración pedida", () => adminApi.rebuild())}
        >
          Regenerar sitio
        </button>
      </div>
      {message && <p className="rounded-lg bg-gray-50 px-4 py-2 text-sm text-gray-700">{message}</p>}
      {!rows ? (
        <p className="text-gray-500">Cargando…</p>
      ) : rows.length === 0 ? (
        <p className="text-gray-500">Todavía no hay artículos. Pídele a Claude (con el conector del blog) que escriba el primero.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-2">Artículo</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2">Palabras</th>
                <th className="px-4 py-2">Validador</th>
                <th className="px-4 py-2">Actualizado</th>
                <th className="px-4 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-t border-gray-200 align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900">{a.title}</p>
                    <p className="text-xs text-gray-500">/blog/{a.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        a.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {a.status === "published" ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{a.wordCount}</td>
                  <td className="px-4 py-3">
                    {a.errors ? (
                      <span className="text-red-700">{a.errors} error(es)</span>
                    ) : (
                      <span className="text-emerald-700">Sin errores</span>
                    )}
                    {a.warnings ? <span className="block text-xs text-amber-700">{a.warnings} sugerencia(s)</span> : null}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(a.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link to={`/blog/vista-previa?id=${a.id}`} className={`${btn} border-gray-300`}>
                        Vista previa
                      </Link>
                      {a.status === "draft" ? (
                        <button
                          type="button"
                          className={`${btn} border-primary-600 bg-primary-600 text-white`}
                          disabled={!!busy || a.errors > 0}
                          onClick={() => run(a.id, "Publicado", () => adminApi.publish(a.id))}
                        >
                          Publicar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`${btn} border-gray-300`}
                          disabled={!!busy}
                          onClick={() => run(a.id, "Despublicado", () => adminApi.unpublish(a.id))}
                        >
                          Despublicar
                        </button>
                      )}
                      <button
                        type="button"
                        className={`${btn} border-red-200 text-red-700`}
                        disabled={!!busy}
                        onClick={() => {
                          if (confirm(`¿Eliminar "${a.title}"? No se puede deshacer.`)) {
                            run(a.id, "Eliminado", () => adminApi.remove(a.id).then(() => ({})));
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function PhotoRow({ photo, onChange, onAuthError }: { photo: AdminPhoto; onChange: () => void; onAuthError: () => void }) {
  const [alt, setAlt] = useState(photo.alt);
  const [tags, setTags] = useState(photo.tags.join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = alt !== photo.alt || tags !== photo.tags.join(", ");

  const save = async (patch: Parameters<typeof adminApi.updatePhoto>[1]) => {
    setBusy(true);
    setError(null);
    try {
      await adminApi.updatePhoto(photo.id, patch);
      onChange();
    } catch (e) {
      if (e instanceof AuthError) onAuthError();
      else setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex gap-4 rounded-xl border border-gray-200 p-3">
      <a href={photo.url} target="_blank" rel="noreferrer" className="shrink-0">
        <img src={photo.thumbUrl ?? photo.url} alt={photo.alt} className="h-24 w-32 rounded-lg object-cover" loading="lazy" />
      </a>
      <div className="min-w-0 flex-1 space-y-2 text-sm">
        <textarea
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5"
          aria-label="Texto alternativo"
        />
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5"
          placeholder="etiquetas, separadas, por comas"
          aria-label="Etiquetas"
        />
        {photo.notes && <p className="text-xs text-gray-500">Nota: {photo.notes}</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={`${btn} border-gray-300`}
            disabled={!dirty || busy}
            onClick={() => save({ alt, tags: tags.split(",").map((t) => t.trim()).filter(Boolean) })}
          >
            Guardar
          </button>
          <button
            type="button"
            className={`${btn} ${photo.approved ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-700"}`}
            disabled={busy}
            onClick={() => save({ approved: !photo.approved })}
          >
            {photo.approved ? "Aprobada ✓" : "Aprobar"}
          </button>
          <button
            type="button"
            className={`${btn} border-red-200 text-red-700`}
            disabled={busy}
            onClick={async () => {
              if (!confirm("¿Eliminar esta foto? Si algún artículo la usa, dejará de verse.")) return;
              setBusy(true);
              try {
                await adminApi.deletePhoto(photo.id);
                onChange();
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            Eliminar
          </button>
          <span className="text-xs text-gray-400">
            {photo.width}×{photo.height}
          </span>
        </div>
      </div>
    </li>
  );
}

function PhotosTab({ onAuthError }: { onAuthError: () => void }) {
  const [photos, setPhotos] = useState<AdminPhoto[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      setPhotos((await adminApi.listPhotos()).photos);
    } catch (error) {
      if (error instanceof AuthError) onAuthError();
      else setMessage((error as Error).message);
    }
  }, [onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const files = (data.getAll("files") as File[]).filter((f) => f.size);
    const alt = String(data.get("alt") ?? "").trim();
    if (!files.length) return setMessage("Elige al menos una foto.");
    if (alt.length < 15) return setMessage("El texto alternativo debe describir lo que se ve (mínimo 15 caracteres).");
    setUploading(true);
    setMessage(null);
    try {
      for (const [i, file] of files.entries()) {
        const processed = await processPhoto(file);
        const body = new FormData();
        body.set("file", processed.full, "foto.jpg");
        body.set("thumb", processed.thumb, "foto-thumb.jpg");
        body.set("width", String(processed.width));
        body.set("height", String(processed.height));
        body.set("alt", files.length > 1 ? `${alt} (${i + 1})` : alt);
        body.set("tags", String(data.get("tags") ?? ""));
        body.set("notes", String(data.get("notes") ?? ""));
        body.set("source", file.name);
        body.set("approved", data.get("approved") ? "1" : "0");
        await adminApi.uploadPhoto(body);
      }
      setMessage(`${files.length} foto(s) subida(s).`);
      form.reset();
      await load();
    } catch (error) {
      if (error instanceof AuthError) onAuthError();
      else setMessage((error as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Banco de fotos</h2>
      <form onSubmit={upload} className="grid gap-3 rounded-2xl border border-gray-200 p-5 text-sm md:grid-cols-2">
        <label className="space-y-1 md:col-span-2">
          <span className="font-medium text-gray-700">Fotos o capturas reales (se reducen a 1600 px, JPEG y sin EXIF/GPS)</span>
          <input name="files" type="file" accept="image/*" multiple className="block w-full" />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="font-medium text-gray-700">Texto alternativo: lo que se ve de verdad</span>
          <input name="alt" className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Panel de n8n con el flujo que registra pedidos de WhatsApp en ERPNext" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-gray-700">Etiquetas</span>
          <input name="tags" className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="n8n, whatsapp, erpnext" />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-gray-700">Nota para Claude (opcional)</span>
          <input name="notes" className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Datos del cliente difuminados" />
        </label>
        <label className="flex items-center gap-2">
          <input name="approved" type="checkbox" defaultChecked /> Aprobada para el blog
        </label>
        <div className="flex items-center justify-end gap-3">
          {message && <span className="text-gray-600">{message}</span>}
          <button type="submit" disabled={uploading} className="rounded-xl bg-primary-600 px-5 py-2.5 font-semibold text-white hover:bg-primary-500 disabled:opacity-50">
            {uploading ? "Subiendo…" : "Subir"}
          </button>
        </div>
      </form>
      <p className="text-xs text-gray-500">
        Antes de aprobar, revisa que no se vean datos de clientes (nombres, correos, RUC, facturas, caras). Si los hay, difumínalos o no la apruebes.
      </p>
      {!photos ? (
        <p className="text-gray-500">Cargando…</p>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {photos.map((p) => (
            <PhotoRow key={`${p.id}-${p.alt}-${p.approved}`} photo={p} onChange={load} onAuthError={onAuthError} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Panel del blog: artículos (vista previa, publicar, despublicar, eliminar) y fotos. */
export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [tab, setTab] = useState<"articles" | "photos">("articles");

  useEffect(() => setAuthed(!!getAdminKey()), []);

  const onAuthError = useCallback(() => {
    clearAdminKey();
    setError("Clave incorrecta.");
    setAuthed(false);
  }, []);

  return (
    <BlogPage>
      <BlogHeader />
      <main className="mx-auto max-w-[1200px] px-6 pb-24 pt-10 md:px-12">
        {authed === false && <AdminLogin onLogin={() => setAuthed(true)} error={error} />}
        {authed && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {(["articles", "photos"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`rounded-xl px-4 py-2 font-semibold ${tab === t ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-700"}`}
                  >
                    {t === "articles" ? "Blog" : "Fotos"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="text-sm text-gray-500 underline"
                onClick={() => {
                  clearAdminKey();
                  setAuthed(false);
                }}
              >
                Cerrar sesión
              </button>
            </div>
            {tab === "articles" ? <ArticlesTab onAuthError={onAuthError} /> : <PhotosTab onAuthError={onAuthError} />}
          </div>
        )}
      </main>
    </BlogPage>
  );
}
