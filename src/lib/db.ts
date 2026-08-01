import { SupabaseClient, createClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase (server-side). Retorna null quando as variáveis de
 * ambiente não estão configuradas — nesse caso o app usa o fallback
 * em memória (útil para desenvolvimento local e testes).
 */
let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  client = url && key ? createClient(url, key) : null;
  return client;
}
