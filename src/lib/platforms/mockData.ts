import {
  AccountMetrics,
  PlatformId,
  SocialComment,
  SocialPost,
  SocialProfile,
} from "./types";

/**
 * Gerador determinístico de dados simulados, semeado pelo handle+plataforma.
 * Permite validar o produto de ponta a ponta antes de integrar as APIs
 * oficiais de cada rede (Graph API, TikTok API, X API etc.).
 */
function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const CAPTIONS = [
  "Bastidores do projeto de hoje 🎬",
  "3 dicas que mudaram meu jogo nas redes",
  "Respondendo as perguntas de vocês!",
  "Novo vídeo no ar, corre lá!",
  "Rotina de criação de conteúdo",
  "Colab especial chegando 👀",
  "Antes e depois: 6 meses de consistência",
  "O erro que quase todo criador comete",
  "Tutorial rápido pra vocês",
  "Agradecendo cada um de vocês ❤️",
];

const COMMENTS: { text: string; sentiment: SocialComment["sentiment"] }[] = [
  { text: "Conteúdo incrível, parabéns!", sentiment: "positive" },
  { text: "Amei esse vídeo ❤️", sentiment: "positive" },
  { text: "Poderia falar mais sobre isso?", sentiment: "neutral" },
  { text: "Primeira vez aqui, já segui!", sentiment: "positive" },
  { text: "Não concordo muito, mas respeito", sentiment: "negative" },
  { text: "Qual equipamento você usa?", sentiment: "neutral" },
  { text: "Melhor perfil que sigo!", sentiment: "positive" },
  { text: "Áudio ficou baixo nesse", sentiment: "negative" },
  { text: "Faz parte 2 por favor!", sentiment: "positive" },
  { text: "Salvei pra ver depois", sentiment: "neutral" },
];

const POST_TYPES: SocialPost["type"][] = ["video", "image", "reel", "text"];

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export function mockProfile(platform: PlatformId, handle: string): SocialProfile {
  const rnd = seededRandom(`${platform}:${handle}:profile`);
  const followers = Math.floor(5_000 + rnd() * 995_000);
  return {
    handle,
    displayName: handle.replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    followers,
    following: Math.floor(100 + rnd() * 2_000),
    postsCount: Math.floor(50 + rnd() * 950),
    bio: "Criador(a) de conteúdo | Parcerias via DM",
  };
}

export function mockPosts(platform: PlatformId, handle: string, limit = 20): SocialPost[] {
  const rnd = seededRandom(`${platform}:${handle}:posts`);
  const { followers } = mockProfile(platform, handle);
  return Array.from({ length: limit }, (_, i) => {
    const reach = Math.floor(followers * (0.15 + rnd() * 0.8));
    const likes = Math.floor(reach * (0.03 + rnd() * 0.12));
    const comments = Math.floor(likes * (0.02 + rnd() * 0.08));
    const shares = Math.floor(likes * (0.01 + rnd() * 0.06));
    return {
      id: `${platform}-${handle}-post-${i}`,
      type: POST_TYPES[Math.floor(rnd() * POST_TYPES.length)],
      caption: CAPTIONS[Math.floor(rnd() * CAPTIONS.length)],
      publishedAt: daysAgo(Math.floor(i * 1.5 + rnd() * 2)),
      likes,
      comments,
      shares,
      views: Math.floor(reach * (1 + rnd() * 1.5)),
      reach,
      engagementRate: Number((((likes + comments + shares) / reach) * 100).toFixed(2)),
    };
  });
}

export function mockComments(platform: PlatformId, handle: string, limit = 30): SocialComment[] {
  const rnd = seededRandom(`${platform}:${handle}:comments`);
  const posts = mockPosts(platform, handle, 10);
  return Array.from({ length: limit }, (_, i) => {
    const c = COMMENTS[Math.floor(rnd() * COMMENTS.length)];
    return {
      id: `${platform}-${handle}-comment-${i}`,
      postId: posts[Math.floor(rnd() * posts.length)].id,
      author: `user_${Math.floor(rnd() * 9999)}`,
      text: c.text,
      likes: Math.floor(rnd() * 200),
      sentiment: c.sentiment,
      publishedAt: daysAgo(Math.floor(rnd() * 30)),
    };
  });
}

export function mockMetrics(platform: PlatformId, handle: string): AccountMetrics {
  const rnd = seededRandom(`${platform}:${handle}:metrics`);
  const profile = mockProfile(platform, handle);
  const posts = mockPosts(platform, handle, 20);
  const avgLikes = Math.floor(posts.reduce((s, p) => s + p.likes, 0) / posts.length);
  const avgComments = Math.floor(posts.reduce((s, p) => s + p.comments, 0) / posts.length);
  const avgEngagementRate = Number(
    (posts.reduce((s, p) => s + p.engagementRate, 0) / posts.length).toFixed(2)
  );
  const growth = Math.floor(profile.followers * (0.01 + rnd() * 0.08));
  const timeline = Array.from({ length: 30 }, (_, i) => ({
    date: daysAgo(29 - i).slice(0, 10),
    value: Math.floor(profile.followers - growth + (growth * i) / 29 + rnd() * growth * 0.05),
  }));
  const hours = [8, 12, 18, 19, 20, 21];
  return {
    followers: profile.followers,
    followersGrowth30d: growth,
    avgEngagementRate,
    totalReach30d: posts.reduce((s, p) => s + p.reach, 0),
    totalImpressions30d: posts.reduce((s, p) => s + p.views, 0),
    avgLikes,
    avgComments,
    bestPostingHours: hours.filter(() => rnd() > 0.4).slice(0, 3),
    followersTimeline: timeline,
  };
}
