import { mockComments, mockMetrics, mockPosts, mockProfile } from "./mockData";
import { PlatformConnector, PlatformId, PlatformInfo } from "./types";

const PLATFORM_INFOS: PlatformInfo[] = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#E1306C",
    icon: "📸",
    description: "Posts, Reels, Stories, alcance e engajamento",
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    icon: "👥",
    description: "Páginas, publicações, reações e alcance",
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#010101",
    icon: "🎵",
    description: "Vídeos, visualizações, curtidas e compartilhamentos",
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    color: "#14171A",
    icon: "🐦",
    description: "Posts, impressões, reposts e respostas",
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#FF0000",
    icon: "▶️",
    description: "Vídeos, inscritos, visualizações e retenção",
  },
  {
    id: "kwai",
    name: "Kwai",
    color: "#FF7E00",
    icon: "🎬",
    description: "Vídeos curtos, curtidas e alcance",
  },
];

/**
 * Cria um conector simulado para a plataforma. Ao integrar as APIs oficiais,
 * substitua a implementação mantendo a interface `PlatformConnector` —
 * o restante da aplicação não precisa mudar.
 */
function createMockConnector(info: PlatformInfo): PlatformConnector {
  return {
    info,
    fetchProfile: async (handle) => mockProfile(info.id, handle),
    fetchPosts: async (handle, limit) => mockPosts(info.id, handle, limit),
    fetchComments: async (handle, limit) => mockComments(info.id, handle, limit),
    fetchMetrics: async (handle) => mockMetrics(info.id, handle),
  };
}

const registry = new Map<PlatformId, PlatformConnector>(
  PLATFORM_INFOS.map((info) => [info.id, createMockConnector(info)])
);

export function listPlatforms(): PlatformInfo[] {
  return PLATFORM_INFOS;
}

export function getConnector(platform: PlatformId): PlatformConnector {
  const connector = registry.get(platform);
  if (!connector) throw new Error(`Plataforma não suportada: ${platform}`);
  return connector;
}

export function isPlatformId(value: string): value is PlatformId {
  return PLATFORM_INFOS.some((p) => p.id === value);
}
