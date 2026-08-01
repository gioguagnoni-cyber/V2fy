export type PlatformId =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "twitter"
  | "youtube"
  | "kwai";

export interface PlatformInfo {
  id: PlatformId;
  name: string;
  color: string;
  icon: string;
  description: string;
}

export interface SocialProfile {
  handle: string;
  displayName: string;
  followers: number;
  following: number;
  postsCount: number;
  bio: string;
}

export interface SocialPost {
  id: string;
  type: "video" | "image" | "text" | "reel" | "story";
  caption: string;
  publishedAt: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  reach: number;
  engagementRate: number;
}

export interface SocialComment {
  id: string;
  postId: string;
  author: string;
  text: string;
  likes: number;
  sentiment: "positive" | "neutral" | "negative";
  publishedAt: string;
}

export interface AccountMetrics {
  followers: number;
  followersGrowth30d: number;
  avgEngagementRate: number;
  totalReach30d: number;
  totalImpressions30d: number;
  avgLikes: number;
  avgComments: number;
  bestPostingHours: number[];
  followersTimeline: { date: string; value: number }[];
}

/**
 * Contrato que todo conector de plataforma deve implementar.
 * Para adicionar uma nova rede social, crie um conector que implemente
 * esta interface e registre-o em `registry.ts`.
 */
export interface PlatformConnector {
  info: PlatformInfo;
  fetchProfile(handle: string): Promise<SocialProfile>;
  fetchPosts(handle: string, limit?: number): Promise<SocialPost[]>;
  fetchComments(handle: string, limit?: number): Promise<SocialComment[]>;
  fetchMetrics(handle: string): Promise<AccountMetrics>;
}

export interface LinkedAccount {
  id: string;
  platform: PlatformId;
  handle: string;
  linkedAt: string;
}
