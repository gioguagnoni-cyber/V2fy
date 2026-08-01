"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StrategicInsights } from "@/lib/analysis";
import {
  AccountMetrics,
  LinkedAccount,
  PlatformInfo,
  SocialComment,
  SocialPost,
  SocialProfile,
} from "@/lib/platforms/types";

interface InsightsResponse {
  account: LinkedAccount;
  platform: PlatformInfo;
  profile: SocialProfile;
  metrics: AccountMetrics;
  posts: SocialPost[];
  comments: SocialComment[];
  insights: StrategicInsights;
}

const nf = new Intl.NumberFormat("pt-BR");

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function AccountPage({
  params,
}: {
  params: { accountId: string };
}) {
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/accounts/${params.accountId}/insights`).then(async (r) => {
      if (!r.ok) {
        setNotFound(true);
        return;
      }
      setData(await r.json());
    });
  }, [params.accountId]);

  if (notFound) {
    return (
      <p className="text-slate-400">
        Conta não encontrada.{" "}
        <Link href="/dashboard" className="text-violet-400 underline">
          Voltar ao dashboard
        </Link>
      </p>
    );
  }

  if (!data) return <p className="text-slate-400">Analisando conta...</p>;

  const { platform, profile, metrics, insights, comments } = data;

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <span className="text-4xl">{platform.icon}</span>
        <div>
          <h1 className="text-2xl font-bold">
            {profile.displayName}{" "}
            <span className="text-base font-normal text-slate-400">
              @{profile.handle} · {platform.name}
            </span>
          </h1>
          <p className="text-sm text-slate-400">{profile.bio}</p>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Seguidores" value={nf.format(metrics.followers)} />
        <Stat
          label="Crescimento (30d)"
          value={`+${nf.format(metrics.followersGrowth30d)}`}
        />
        <Stat
          label="Engajamento médio"
          value={`${metrics.avgEngagementRate}%`}
        />
        <Stat label="Alcance (30d)" value={nf.format(metrics.totalReach30d)} />
        <Stat
          label="Impressões (30d)"
          value={nf.format(metrics.totalImpressions30d)}
        />
        <Stat label="Média de curtidas" value={nf.format(metrics.avgLikes)} />
        <Stat
          label="Média de comentários"
          value={nf.format(metrics.avgComments)}
        />
        <Stat
          label="Melhores horários"
          value={metrics.bestPostingHours.map((h) => `${h}h`).join(", ")}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Recomendações estratégicas
        </h2>
        <ul className="space-y-3">
          {insights.recommendations.map((rec, i) => (
            <li
              key={i}
              className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-4 text-sm text-slate-200"
            >
              💡 {rec}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Sentimento da audiência</h2>
        <div className="flex h-4 overflow-hidden rounded-full">
          <div
            className="bg-emerald-500"
            style={{ width: `${insights.sentiment.positive}%` }}
          />
          <div
            className="bg-slate-500"
            style={{ width: `${insights.sentiment.neutral}%` }}
          />
          <div
            className="bg-red-500"
            style={{ width: `${insights.sentiment.negative}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-slate-400">
          {insights.sentiment.positive}% positivo · {insights.sentiment.neutral}
          % neutro · {insights.sentiment.negative}% negativo
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Melhores publicações</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-slate-400">
              <tr>
                <th className="px-4 py-3">Publicação</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Curtidas</th>
                <th className="px-4 py-3">Comentários</th>
                <th className="px-4 py-3">Alcance</th>
                <th className="px-4 py-3">Engajamento</th>
              </tr>
            </thead>
            <tbody>
              {insights.topPosts.map((post) => (
                <tr key={post.id} className="border-t border-slate-800">
                  <td className="max-w-xs truncate px-4 py-3 text-white">
                    {post.caption}
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-300">
                    {post.type}
                  </td>
                  <td className="px-4 py-3">{nf.format(post.likes)}</td>
                  <td className="px-4 py-3">{nf.format(post.comments)}</td>
                  <td className="px-4 py-3">{nf.format(post.reach)}</td>
                  <td className="px-4 py-3 font-semibold text-violet-400">
                    {post.engagementRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Comentários recentes</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {comments.slice(0, 8).map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm"
            >
              <p className="text-slate-200">{c.text}</p>
              <p className="mt-2 text-xs text-slate-500">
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
      </section>
    </div>
  );
}
