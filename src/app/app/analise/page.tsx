"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  BarsChart,
  ChartCard,
  DonutChart,
  StatCard,
  TrendChart,
} from "@/components/charts";
import { StrategicInsights } from "@/lib/analysis";
import { OverviewResponse } from "@/lib/overview";
import {
  AccountMetrics,
  LinkedAccount,
  PlatformInfo,
  SocialComment,
  SocialPost,
  SocialProfile,
} from "@/lib/platforms/types";

const nf = new Intl.NumberFormat("pt-BR");
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact" });

interface InsightsResponse {
  account: LinkedAccount;
  platform: PlatformInfo;
  profile: SocialProfile;
  metrics: AccountMetrics;
  posts: SocialPost[];
  comments: SocialComment[];
  insights: StrategicInsights;
}

function GeneralAnalysis({ overview }: { overview: OverviewResponse }) {
  const followersPie = overview.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.followers,
    color:
      n.platform.color === "#010101" || n.platform.color === "#14171A"
        ? "#94a3b8"
        : n.platform.color,
  }));
  const engagementBars = overview.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.avgEngagementRate,
    color: "#8b5cf6",
  }));
  const growthBars = overview.networks.map((n) => ({
    name: n.platform.name,
    value: n.metrics.followersGrowth30d,
    color: "#34d399",
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Seguidores totais"
          value={compact.format(overview.totals.followers)}
        />
        <StatCard
          label="Crescimento (30d)"
          value={`+${compact.format(overview.totals.growth30d)}`}
        />
        <StatCard
          label="Engajamento médio"
          value={`${overview.totals.avgEngagementRate}%`}
        />
        <StatCard
          label="Alcance (30d)"
          value={compact.format(overview.totals.reach30d)}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Distribuição de seguidores">
          <DonutChart data={followersPie} />
        </ChartCard>
        <ChartCard title="Engajamento por rede (%)">
          <BarsChart data={engagementBars} unit="%" />
        </ChartCard>
        <ChartCard title="Novos seguidores por rede (30 dias)">
          <BarsChart data={growthBars} />
        </ChartCard>
        <ChartCard title="Melhor post de cada rede">
          <ul className="space-y-3">
            {overview.networks.map((n) =>
              n.topPost ? (
                <li key={n.account.id} className="text-sm">
                  <span className="mr-2">{n.platform.icon}</span>
                  <span className="text-slate-200">{n.topPost.caption}</span>
                  <span className="ml-2 font-semibold text-violet-400">
                    {n.topPost.engagementRate}%
                  </span>
                </li>
              ) : null
            )}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}

function AccountAnalysis({ accountId }: { accountId: string }) {
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setData(null);
    setNotFound(false);
    fetch(`/api/accounts/${encodeURIComponent(accountId)}/insights`).then(
      async (r) => {
        if (!r.ok) {
          setNotFound(true);
          return;
        }
        setData(await r.json());
      }
    );
  }, [accountId]);

  if (notFound) return <p className="text-slate-400">Conta não encontrada.</p>;
  if (!data) return <p className="text-slate-400">Analisando conta...</p>;

  const { platform, profile, metrics, insights, comments } = data;

  const sentimentPie = [
    { name: "Positivo", value: insights.sentiment.positive, color: "#34d399" },
    { name: "Neutro", value: insights.sentiment.neutral, color: "#94a3b8" },
    { name: "Negativo", value: insights.sentiment.negative, color: "#f87171" },
  ];
  const topPostsBars = insights.topPosts.map((p, i) => ({
    name: `#${i + 1}`,
    value: p.engagementRate,
    color: "#8b5cf6",
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="text-4xl">{platform.icon}</span>
        <div>
          <h2 className="text-xl font-bold">
            {profile.displayName}{" "}
            <span className="text-sm font-normal text-slate-400">
              @{profile.handle} · {platform.name}
            </span>
          </h2>
          <p className="text-sm text-slate-400">{profile.bio}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Seguidores"
          value={compact.format(metrics.followers)}
          hint={`+${nf.format(metrics.followersGrowth30d)} em 30 dias`}
        />
        <StatCard
          label="Engajamento médio"
          value={`${metrics.avgEngagementRate}%`}
        />
        <StatCard
          label="Alcance (30d)"
          value={compact.format(metrics.totalReach30d)}
        />
        <StatCard
          label="Melhores horários"
          value={metrics.bestPostingHours.map((h) => `${h}h`).join(", ")}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Evolução de seguidores (30 dias)">
          <TrendChart data={metrics.followersTimeline} color="#8b5cf6" />
        </ChartCard>
        <ChartCard title="Sentimento da audiência">
          <DonutChart data={sentimentPie} />
        </ChartCard>
        <ChartCard title="Engajamento dos melhores posts (%)">
          <BarsChart data={topPostsBars} unit="%" />
        </ChartCard>
        <ChartCard title="Recomendações estratégicas">
          <ul className="space-y-3">
            {insights.recommendations.map((rec, i) => (
              <li
                key={i}
                className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3 text-sm text-slate-200"
              >
                💡 {rec}
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      <ChartCard title="Melhores publicações">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-3 py-2">Publicação</th>
                <th className="px-3 py-2">Tipo</th>
                <th className="px-3 py-2">Curtidas</th>
                <th className="px-3 py-2">Comentários</th>
                <th className="px-3 py-2">Alcance</th>
                <th className="px-3 py-2">Engajamento</th>
              </tr>
            </thead>
            <tbody>
              {insights.topPosts.map((post) => (
                <tr key={post.id} className="border-t border-slate-800">
                  <td className="max-w-xs truncate px-3 py-2 text-white">
                    {post.caption}
                  </td>
                  <td className="px-3 py-2 capitalize text-slate-300">
                    {post.type}
                  </td>
                  <td className="px-3 py-2">{nf.format(post.likes)}</td>
                  <td className="px-3 py-2">{nf.format(post.comments)}</td>
                  <td className="px-3 py-2">{nf.format(post.reach)}</td>
                  <td className="px-3 py-2 font-semibold text-violet-400">
                    {post.engagementRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      <ChartCard title="Comentários recentes">
        <div className="grid gap-3 sm:grid-cols-2">
          {comments.slice(0, 6).map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm"
            >
              <p className="text-slate-200">{c.text}</p>
              <p className="mt-1 text-xs text-slate-500">
                @{c.author} ·{" "}
                <span
                  className={
                    c.sentiment === "positive"
                      ? "text-emerald-400"
                      : c.sentiment === "negative"
                        ? "text-red-400"
                        : "text-slate-400"
                  }
                >
                  {c.sentiment === "positive"
                    ? "positivo"
                    : c.sentiment === "negative"
                      ? "negativo"
                      : "neutro"}
                </span>
              </p>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}

function AnaliseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selected = searchParams.get("conta") ?? "todas";
  const [overview, setOverview] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => r.json())
      .then(setOverview);
  }, []);

  if (!overview) return <p className="text-slate-400">Carregando análise...</p>;

  if (overview.networks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 p-12 text-center text-slate-400">
        Conecte uma rede social para ver as análises.{" "}
        <Link href="/app/redes/conectar" className="text-violet-400 underline">
          Conectar agora
        </Link>
      </div>
    );
  }

  const select = (value: string) => {
    router.replace(
      value === "todas"
        ? "/app/analise"
        : `/app/analise?conta=${encodeURIComponent(value)}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => select("todas")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            selected === "todas"
              ? "bg-violet-600 text-white"
              : "border border-slate-700 text-slate-300 hover:bg-slate-800"
          }`}
        >
          🌐 Todas as redes
        </button>
        {overview.networks.map((n) => (
          <button
            key={n.account.id}
            onClick={() => select(n.account.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              selected === n.account.id
                ? "bg-violet-600 text-white"
                : "border border-slate-700 text-slate-300 hover:bg-slate-800"
            }`}
          >
            {n.platform.icon} {n.platform.name}
          </button>
        ))}
      </div>

      {selected === "todas" ? (
        <GeneralAnalysis overview={overview} />
      ) : (
        <AccountAnalysis accountId={selected} />
      )}
    </div>
  );
}

export default function AnalisePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Análise</h1>
        <p className="text-sm text-slate-400">
          Analise todas as redes juntas ou cada uma separadamente.
        </p>
      </div>
      <Suspense fallback={<p className="text-slate-400">Carregando...</p>}>
        <AnaliseContent />
      </Suspense>
    </div>
  );
}
