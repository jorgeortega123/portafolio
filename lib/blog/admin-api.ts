import { PUBLIC_API_URL } from "@/lib/site";
import type { Article, ValidationReport } from "./types";

/** Cliente del panel: todas las llamadas llevan la clave del panel como Bearer. */
const KEY_STORAGE = "blog-admin-key";

export const getAdminKey = () => (typeof window === "undefined" ? "" : localStorage.getItem(KEY_STORAGE) ?? "");
export const setAdminKey = (key: string) => localStorage.setItem(KEY_STORAGE, key.trim());
export const clearAdminKey = () => localStorage.removeItem(KEY_STORAGE);

export class AuthError extends Error {}

export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${getAdminKey()}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const res = await fetch(`${PUBLIC_API_URL}${path}`, { ...init, headers });
  if (res.status === 401) throw new AuthError("Clave incorrecta");
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export interface AdminArticleRow {
  id: string;
  slug: string;
  title: string;
  status: "draft" | "published";
  wordCount: number;
  updatedAt: string;
  publishedAt: string | null;
  createdBy: string | null;
  errors: number;
  warnings: number;
}

export interface AdminPhoto {
  id: string;
  url: string;
  thumbUrl: string | null;
  width: number | null;
  height: number | null;
  alt: string;
  tags: string[];
  approved: boolean;
  notes: string | null;
  source: string | null;
  createdAt: string;
}

export interface PublishResult {
  ok: boolean;
  article?: Article;
  report?: ValidationReport;
  deploy?: { triggered: boolean; message: string };
  error?: string;
}

export const adminApi = {
  listArticles: () => adminFetch<{ articles: AdminArticleRow[] }>("/articles/admin"),
  getArticle: (id: string) =>
    adminFetch<{ article: Article; report: ValidationReport }>(`/articles/admin/${encodeURIComponent(id)}`),
  publish: (id: string) =>
    adminFetch<PublishResult>(`/articles/admin/${encodeURIComponent(id)}/publish`, { method: "POST" }),
  unpublish: (id: string) =>
    adminFetch<PublishResult>(`/articles/admin/${encodeURIComponent(id)}/unpublish`, { method: "POST" }),
  remove: (id: string) => adminFetch<{ ok: boolean }>(`/articles/admin/${encodeURIComponent(id)}`, { method: "DELETE" }),
  rebuild: () => adminFetch<{ ok: boolean; deploy: { triggered: boolean; message: string } }>("/articles/admin/rebuild", { method: "POST" }),
  listPhotos: () => adminFetch<{ photos: AdminPhoto[] }>("/blog-photos/admin"),
  uploadPhoto: (form: FormData) => adminFetch<{ photo: AdminPhoto }>("/blog-photos/admin", { method: "POST", body: form }),
  updatePhoto: (id: string, patch: Partial<Pick<AdminPhoto, "alt" | "tags" | "approved" | "notes">>) =>
    adminFetch<{ photo: AdminPhoto }>(`/blog-photos/admin/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deletePhoto: (id: string) => adminFetch<{ ok: boolean }>(`/blog-photos/admin/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
