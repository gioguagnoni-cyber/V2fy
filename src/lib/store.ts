import { getSupabase } from "./db";
import { AccountMetrics, LinkedAccount, PlatformId } from "./platforms/types";

/**
 * Repositório de contas vinculadas e histórico de métricas.
 * Usa Supabase/Postgres quando SUPABASE_URL/SUPABASE_KEY estão configuradas;
 * caso contrário, cai no armazenamento em memória (desenvolvimento local).
 */

const globalStore = globalThis as unknown as {
  __v2fyAccounts?: Map<string, LinkedAccount>;
};

function memoryAccounts(): Map<string, LinkedAccount> {
  if (!globalStore.__v2fyAccounts) {
    globalStore.__v2fyAccounts = new Map();
  }
  return globalStore.__v2fyAccounts;
}

interface AccountRow {
  id: string;
  platform: PlatformId;
  handle: string;
  linked_at: string;
}

function fromRow(row: AccountRow): LinkedAccount {
  return {
    id: row.id,
    platform: row.platform,
    handle: row.handle,
    linkedAt: row.linked_at,
  };
}

export async function listAccounts(): Promise<LinkedAccount[]> {
  const db = getSupabase();
  if (!db) {
    return Array.from(memoryAccounts().values()).sort((a, b) =>
      a.linkedAt.localeCompare(b.linkedAt)
    );
  }
  const { data, error } = await db
    .from("linked_accounts")
    .select("id, platform, handle, linked_at")
    .order("linked_at", { ascending: true });
  if (error) throw new Error(`Erro ao listar contas: ${error.message}`);
  return (data as AccountRow[]).map(fromRow);
}

export async function getAccount(id: string): Promise<LinkedAccount | undefined> {
  const db = getSupabase();
  if (!db) return memoryAccounts().get(id);
  const { data, error } = await db
    .from("linked_accounts")
    .select("id, platform, handle, linked_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Erro ao buscar conta: ${error.message}`);
  return data ? fromRow(data as AccountRow) : undefined;
}

export async function linkAccount(
  platform: PlatformId,
  handle: string
): Promise<LinkedAccount> {
  const id = `${platform}:${handle.toLowerCase()}`;
  const account: LinkedAccount = {
    id,
    platform,
    handle,
    linkedAt: new Date().toISOString(),
  };
  const db = getSupabase();
  if (!db) {
    memoryAccounts().set(id, account);
    return account;
  }
  const { error } = await db.from("linked_accounts").upsert({
    id,
    platform,
    handle,
    linked_at: account.linkedAt,
  });
  if (error) throw new Error(`Erro ao vincular conta: ${error.message}`);
  return account;
}

export async function unlinkAccount(id: string): Promise<boolean> {
  const db = getSupabase();
  if (!db) return memoryAccounts().delete(id);
  const { data, error } = await db
    .from("linked_accounts")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw new Error(`Erro ao desvincular conta: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

/**
 * Registra um snapshot das métricas da conta para formar séries históricas.
 * No modo em memória é um no-op (não há persistência entre reinícios).
 */
export async function recordMetricsSnapshot(
  accountId: string,
  metrics: AccountMetrics
): Promise<void> {
  const db = getSupabase();
  if (!db) return;
  const { error } = await db.from("account_metrics_history").insert({
    account_id: accountId,
    followers: metrics.followers,
    followers_growth_30d: metrics.followersGrowth30d,
    avg_engagement_rate: metrics.avgEngagementRate,
    total_reach_30d: metrics.totalReach30d,
    total_impressions_30d: metrics.totalImpressions30d,
    avg_likes: metrics.avgLikes,
    avg_comments: metrics.avgComments,
  });
  if (error) throw new Error(`Erro ao registrar métricas: ${error.message}`);
}
