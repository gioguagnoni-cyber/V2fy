import { NextResponse } from "next/server";
import { analyzeAccount } from "@/lib/analysis";
import { getConnector } from "@/lib/platforms/registry";
import { getAccount, recordMetricsSnapshot } from "@/lib/store";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const account = await getAccount(decodeURIComponent(params.id));
  if (!account) {
    return NextResponse.json({ error: "Conta não encontrada" }, { status: 404 });
  }

  const connector = getConnector(account.platform);
  const [profile, posts, comments, metrics] = await Promise.all([
    connector.fetchProfile(account.handle),
    connector.fetchPosts(account.handle, 20),
    connector.fetchComments(account.handle, 30),
    connector.fetchMetrics(account.handle),
  ]);

  await recordMetricsSnapshot(account.id, metrics);

  const insights = analyzeAccount(metrics, posts, comments);

  return NextResponse.json({
    account,
    platform: connector.info,
    profile,
    metrics,
    posts,
    comments,
    insights,
  });
}
