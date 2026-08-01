"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarsChart,
  ChartCard,
  DonutChart,
  StatCard,
  TrendChart,
} from "@/components/charts";
import { OverviewResponse } from "@/lib/overview";

const nf = new Intl.NumberFormat("pt-BR");
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact" });

export default function AppHome() {
  const [data, setData] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <p className="text-slate-400">Carregando visão geral...</p>;
  }

  if (data.networks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 p-16 text-center">
        <p className="mb-2 text-2xl">🚀</p>
        <h1 className="mb-2 text-xl font-bold">Bem-vindo(a) ao V2fy!</h1>
        <p className="mb-6 text-slate-400">
          Conecte sua primeira rede social para ver seus gráficos e análises
          aqui.
        </p>
        <Link
          href="/app/redes/conectar"
          className="rounded-lg bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-500"
        >
          Conectar rede social
        </Link>
      </div>
    );
  }

  const followersPie = data.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.followers,
    color: n.platform.color === "#010101" || n.platform.color === "#14171A"
      ? "#94a3b8"
      : n.platform.color,
  }));
  const engagementBars = data.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.avgEngagementRate,
    color: "#8b5cf6",
  }));
  const reachBars = data.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.totalReach30d,
    color: "#22d3ee",
  }));

  const timelineMap = new Map<string, number>();
  data.networks.forEach((n) =>
    n.metrics.followersTimeline.forEach((p) =>
      timelineMap.set(p.date, (timelineMap.get(p.date) ?? 0) + p.value)
    )
  );
  const timeline = Array.from(timelineMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-400">
            Visão geral de todas as suas redes conectadas.
          </p>
        </div>
        <Link
          href="/app/analise"
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
        >
          Ver análise completa
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Seguidores totais"
          value={compact.format(data.totals.followers)}
          hint={`+${nf.format(data.totals.growth30d)} nos últimos 30 dias`}
        />
        <StatCard
          label="Engajamento médio"
          value={`${data.totals.avgEngagementRate}%`}
        />
        <StatCard
          label="Alcance (30d)"
          value={compact.format(data.totals.reach30d)}
        />
        <StatCard
          label="Impressões (30d)"
          value={compact.format(data.totals.impressions30d)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Seguidores por rede">
          <DonutChart data={followersPie} />
        </ChartCard>
        <ChartCard title="Crescimento de seguidores (30 dias, todas as redes)">
          <TrendChart data={timeline} color="#8b5cf6" />
        </ChartCard>
        <ChartCard title="Engajamento médio por rede (%)">
          <BarsChart data={engagementBars} unit="%" />
        </ChartCard>
        <ChartCard title="Alcance por rede (30 dias)">
          <BarsChart data={reachBars} />
        </ChartCard>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Destaques por rede</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.networks.map((n) => (
            <Link
              key={n.account.id}
              href={`/app/analise?conta=${encodeURIComponent(n.account.id)}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-violet-500/50"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="text-2xl">{n.platform.icon}</span>
                <div>
                  <p className="font-semibold text-white">{n.platform.name}</p>
                  <p className="text-xs text-slate-400">@{n.account.handle}</p>
                </div>
              </div>
              <p className="text-sm text-slate-300">
                {compact.format(n.metrics.followers)} seguidores ·{" "}
                {n.metrics.avgEngagementRate}% engajamento
              </p>
              {n.topPost && (
                <p className="mt-2 truncate text-xs text-slate-500">
                  🏆 Melhor post: {n.topPost.caption}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
