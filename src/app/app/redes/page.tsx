"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LinkedAccount, PlatformInfo } from "@/lib/platforms/types";

export default function RedesPage() {
  const [accounts, setAccounts] = useState<LinkedAccount[] | null>(null);
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([]);

  const load = useCallback(async () => {
    const [accRes, platRes] = await Promise.all([
      fetch("/api/accounts"),
      fetch("/api/platforms"),
    ]);
    setAccounts(await accRes.json());
    setPlatforms(await platRes.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unlink = async (id: string) => {
    await fetch(`/api/accounts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  };

  const platformOf = (id: string) => platforms.find((p) => p.id === id);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Redes conectadas</h1>
          <p className="text-sm text-slate-400">
            Gerencie as redes sociais vinculadas à sua conta.
          </p>
        </div>
        <Link
          href="/app/redes/conectar"
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
        >
          + Conectar rede
        </Link>
      </div>

      {accounts === null ? (
        <p className="text-slate-400">Carregando...</p>
      ) : accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-12 text-center text-slate-400">
          Nenhuma rede conectada ainda.{" "}
          <Link
            href="/app/redes/conectar"
            className="text-violet-400 underline"
          >
            Conecte sua primeira rede social
          </Link>{" "}
          para começar a análise.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => {
            const p = platformOf(acc.platform);
            return (
              <div
                key={acc.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
              >
                <div className="mb-3 flex items-center gap-3">
                  <span className="text-2xl">{p?.icon ?? "🌐"}</span>
                  <div>
                    <p className="font-semibold text-white">
                      {p?.name ?? acc.platform}
                    </p>
                    <p className="text-sm text-slate-400">@{acc.handle}</p>
                  </div>
                  <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-400">
                    ● Conectada
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/app/analise?conta=${encodeURIComponent(acc.id)}`}
                    className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-violet-500"
                  >
                    Ver análise
                  </Link>
                  <button
                    onClick={() => unlink(acc.id)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    Desconectar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
