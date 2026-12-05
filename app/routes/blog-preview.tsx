import { useCallback, useEffect, useState } from "react";
import type { MetaFunction } from "react-router";
import { Link, useSearchParams } from "react-router";
import AdminLogin from "@/components/admin/AdminLogin";
import ReportPanel from "@/components/admin/ReportPanel";
import ArticleView from "@/components/blog/ArticleView";
import BlogHeader, { BlogPage } from "@/components/blog/BlogHeader";
import { adminApi, AuthError, clearAdminKey, getAdminKey } from "@/lib/blog/admin-api";
import type { Article, ValidationReport } from "@/lib/blog/types";

export const meta: MetaFunction = () => [
  { title: "Vista previa | Blog de Jorge Ortega" },
  { name: "robots", content: "noindex, nofollow" },
];

type State =
  | { kind: "loading" }
  | { kind: "login"; error?: string }
  | { kind: "error"; message: string }
  | { kind: "ready"; article: Article; report: ValidationReport };

/** El borrador tal como se verá, con el informe del validador y el botón Publicar. Solo con la clave. */
export default function BlogPreview() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!getAdminKey()) return setState({ kind: "login" });
    if (!id) return setState({ kind: "error", message: "Falta el parámetro ?id= del borrador." });
    setState({ kind: "loading" });
    try {
      const { article, report } = await adminApi.getArticle(id);
      setState({ kind: "ready", article, report });
    } catch (error) {
      if (error instanceof AuthError) {
        clearAdminKey();
        setState({ kind: "login", error: "Clave incorrecta." });
      } else setState({ kind: "error", message: (error as Error).message });
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (action: "publish" | "unpublish") => {
    if (state.kind !== "ready") return;
    setBusy(true);
    setMessage(null);
    try {
      const res = action === "publish" ? await adminApi.publish(state.article.id) : await adminApi.unpublish(state.article.id);
      setMessage(
        `${action === "publish" ? "Publicado" : "Despublicado"}. ${res.deploy?.message ?? ""}`.trim(),
      );
      await load();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <BlogPage>
      <BlogHeader />
      {state.kind === "login" && <AdminLogin onLogin={load} error={state.error} />}
      {state.kind === "loading" && <p className="p-16 text-center text-gray-500">Cargando borrador…</p>}
      {state.kind === "error" && <p className="p-16 text-center text-red-600">{state.message}</p>}
      {state.kind === "ready" && (
        <>
          <div className="border-b border-amber-200 bg-amber-50">
            <div className="mx-auto grid max-w-[1200px] gap-6 px-6 py-6 md:px-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  Vista previa · {state.article.status === "published" ? "Publicado" : "Borrador"} · /blog/{state.article.slug}
                </p>
                <div className="mt-3">
                  <ReportPanel report={state.report} />
                </div>
              </div>
              <div className="space-y-4 lg:col-span-4 lg:col-start-9">
                {state.article.notes && (
                  <div className="rounded-xl border border-amber-200 bg-white p-4 text-sm">
                    <p className="font-semibold text-gray-900">Notas para el dueño</p>
                    <p className="mt-1 whitespace-pre-line text-gray-700">{state.article.notes}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {state.article.status === "draft" ? (
                    <button
                      type="button"
                      disabled={busy || !state.report.ok}
                      onClick={() => act("publish")}
                      className="rounded-xl bg-primary-600 px-5 py-2.5 font-semibold text-white hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busy ? "Publicando…" : "Publicar"}
                    </button>
                  ) : (
                    <>
                      <Link to={`/blog/${state.article.slug}`} className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-semibold">
                        Ver publicado
                      </Link>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act("unpublish")}
                        className="rounded-xl border border-red-300 bg-white px-5 py-2.5 font-semibold text-red-700 disabled:opacity-40"
                      >
                        Despublicar
                      </button>
                    </>
                  )}
                  <Link to="/admin" className="rounded-xl px-3 py-2.5 text-sm text-gray-600 underline">
                    Ir al panel
                  </Link>
                </div>
                {message && <p className="text-sm text-gray-700">{message}</p>}
              </div>
            </div>
          </div>
          <ArticleView article={state.article} />
        </>
      )}
    </BlogPage>
  );
}
