import { LinkedAccount, PlatformId } from "./platforms/types";

/**
 * Armazenamento em memória das contas vinculadas (MVP).
 * Em produção, substituir por banco de dados (ex.: Postgres/Supabase)
 * com tokens OAuth de cada plataforma por usuário.
 */
const globalStore = globalThis as unknown as {
  __v2fyAccounts?: Map<string, LinkedAccount>;
};

function accounts(): Map<string, LinkedAccount> {
  if (!globalStore.__v2fyAccounts) {
    globalStore.__v2fyAccounts = new Map();
  }
  return globalStore.__v2fyAccounts;
}

export function listAccounts(): LinkedAccount[] {
  return Array.from(accounts().values()).sort((a, b) =>
    a.linkedAt.localeCompare(b.linkedAt)
  );
}

export function getAccount(id: string): LinkedAccount | undefined {
  return accounts().get(id);
}

export function linkAccount(platform: PlatformId, handle: string): LinkedAccount {
  const id = `${platform}:${handle.toLowerCase()}`;
  const account: LinkedAccount = {
    id,
    platform,
    handle,
    linkedAt: new Date().toISOString(),
  };
  accounts().set(id, account);
  return account;
}

export function unlinkAccount(id: string): boolean {
  return accounts().delete(id);
}
