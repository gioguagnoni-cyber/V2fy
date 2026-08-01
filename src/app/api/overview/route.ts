import { NextResponse } from "next/server";
import { getConnector } from "@/lib/platforms/registry";
import { listAccounts } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const accounts = await listAccounts();

  const perAccount = await Promise.all(
    accounts.map(async (account) => {
      const connector = getConnector(account.platform);
      const [metrics, posts] = await Promise.all([
        connector.fetchMetrics(account.handle),
        connector.fetchPosts(account.handle, 20),
      ]);
      return { account, platform: connector.info, metrics, posts };
    })
  );

  const totals = perAccount.reduce(
    (acc, { metrics }) => ({
      followers: acc.followers + metrics.followers,
      growth30d: acc.growth30d + metrics.followersGrowth30d,
      reach30d: acc.reach30d + metrics.totalReach30d,
      impressions30d: acc.impressions30d + metrics.totalImpressions30d,
    }),
    { followers: 0, growth30d: 0, reach30d: 0, impressions30d: 0 }
  );

  const avgEngagementRate =
    perAccount.length === 0
      ? 0
      : Number(
          (
            perAccount.reduce(
              (s, { metrics }) => s + metrics.avgEngagementRate,
              0
            ) / perAccount.length
          ).toFixed(2)
        );

  return NextResponse.json({
    totals: { ...totals, avgEngagementRate },
    networks: perAccount.map(({ account, platform, metrics, posts }) => ({
      account,
      platform,
      metrics,
      topPost: [...posts].sort((a, b) => b.engagementRate - a.engagementRate)[0] ?? null,
    })),
  });
}
