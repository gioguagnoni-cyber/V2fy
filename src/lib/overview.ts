import {
  AccountMetrics,
  LinkedAccount,
  PlatformInfo,
  SocialPost,
} from "./platforms/types";

export interface NetworkOverview {
  account: LinkedAccount;
  platform: PlatformInfo;
  metrics: AccountMetrics;
  topPost: SocialPost | null;
}

export interface OverviewResponse {
  totals: {
    followers: number;
    growth30d: number;
    reach30d: number;
    impressions30d: number;
    avgEngagementRate: number;
  };
  networks: NetworkOverview[];
}
