import { useState, type FormEvent } from "react";
import { setAdminKey } from "@/lib/blog/admin-api";

export default function AdminLogin({ onLogin, error }: { onLogin: () => void; error?: string }) {
  const [key, setKey] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    setAdminKey(key);
    onLogin();
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-16 max-w-sm space-y-4 rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h1 className="text-xl font-bold text-gray-900">Panel del blog</h1>
      <p className="text-sm text-gray-600">Escribe la clave del panel (BLOG_ADMIN_KEY). Se guarda solo en este navegador.</p>
      <input
        type="password"
        autoComplete="current-password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        className="w-full rounded-xl border border-gray-300 px-4 py-2.5 focus:border-primary-400"
        placeholder="Clave del panel"
        aria-label="Clave del panel"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="w-full rounded-xl bg-primary-600 px-4 py-2.5 font-semibold text-white hover:bg-primary-500">
        Entrar
      </button>
    </form>
  );
}
