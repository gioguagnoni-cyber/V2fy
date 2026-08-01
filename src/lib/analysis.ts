import { AccountMetrics, SocialComment, SocialPost } from "./platforms/types";

export interface StrategicInsights {
  topPosts: SocialPost[];
  sentiment: { positive: number; neutral: number; negative: number };
  recommendations: string[];
}

export function analyzeAccount(
  metrics: AccountMetrics,
  posts: SocialPost[],
  comments: SocialComment[]
): StrategicInsights {
  const topPosts = [...posts]
    .sort((a, b) => b.engagementRate - a.engagementRate)
    .slice(0, 5);

  const total = comments.length || 1;
  const sentiment = {
    positive: Math.round(
      (comments.filter((c) => c.sentiment === "positive").length / total) * 100
    ),
    neutral: Math.round(
      (comments.filter((c) => c.sentiment === "neutral").length / total) * 100
    ),
    negative: Math.round(
      (comments.filter((c) => c.sentiment === "negative").length / total) * 100
    ),
  };

  const recommendations: string[] = [];

  const typeStats = new Map<string, { count: number; er: number }>();
  posts.forEach((p) => {
    const s = typeStats.get(p.type) ?? { count: 0, er: 0 };
    typeStats.set(p.type, { count: s.count + 1, er: s.er + p.engagementRate });
  });
  const bestType = Array.from(typeStats.entries())
    .map(([type, s]) => ({ type, avg: s.er / s.count }))
    .sort((a, b) => b.avg - a.avg)[0];
  if (bestType) {
    recommendations.push(
      `Conteúdos do tipo "${bestType.type}" têm o melhor engajamento médio (${bestType.avg.toFixed(
        1
      )}%). Priorize esse formato nas próximas semanas.`
    );
  }

  if (metrics.bestPostingHours.length > 0) {
    recommendations.push(
      `Seus melhores horários de publicação são ${metrics.bestPostingHours
        .map((h) => `${h}h`)
        .join(", ")}. Concentre os posts principais nesses horários.`
    );
  }

  if (metrics.avgEngagementRate < 3) {
    recommendations.push(
      "Taxa de engajamento abaixo de 3%: responda mais comentários e use chamadas para ação (CTA) nas legendas para estimular interação."
    );
  } else {
    recommendations.push(
      `Taxa de engajamento saudável (${metrics.avgEngagementRate}%). Aproveite o momento para testar colaborações e conteúdos em série.`
    );
  }

  if (sentiment.negative > 20) {
    recommendations.push(
      "Volume relevante de comentários negativos: revise os temas dos posts com pior recepção e responda publicamente as críticas construtivas."
    );
  }

  const growthPct = (metrics.followersGrowth30d / metrics.followers) * 100;
  recommendations.push(
    growthPct > 3
      ? `Crescimento forte de seguidores (+${growthPct.toFixed(1)}% em 30 dias). Mantenha a frequência atual de publicação.`
      : `Crescimento de seguidores modesto (+${growthPct.toFixed(1)}% em 30 dias). Experimente Reels/vídeos curtos e trends para ampliar alcance.`
  );

  return { topPosts, sentiment, recommendations };
}
