"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PlatformInfo } from "@/lib/platforms/types";

export default function ConnectPage() {
  const router = useRouter();
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/platforms")
      .then((r) => r.json())
      .then(setPlatforms);
  }, []);

  const link = async () => {
    if (!selected || !handle.trim()) {
      setError("Selecione a plataforma e informe o @usuário.");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: selected, handle }),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Erro ao vincular conta.");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">Vincular rede social</h1>
      <p className="mb-8 text-sm text-slate-400">
        Escolha a plataforma e informe o usuário da conta. A análise começa
        automaticamente após a vinculação.
      </p>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {platforms.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelected(p.id)}
            className={`rounded-xl border p-4 text-left transition ${
              selected === p.id
                ? "border-violet-500 bg-violet-500/10"
                : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{p.icon}</span>
              <div>
                <p className="font-semibold text-white">{p.name}</p>
                <p className="text-xs text-slate-400">{p.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <label className="mb-1 block text-sm font-medium text-slate-300">
        @ da conta
      </label>
      <input
        value={handle}
        onChange={(e) => setHandle(e.target.value)}
        placeholder="ex.: @meuperfil"
        className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
      />

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      <button
        onClick={link}
        disabled={saving}
        className="w-full rounded-lg bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
      >
        {saving ? "Vinculando..." : "Vincular e analisar"}
      </button>
    </div>
  );
}
