import { getSupabase } from "./db";

export interface AppUser {
  id: string;
  fullName: string;
  cpf: string;
  email: string;
  phone: string;
  createdAt: string;
}

const globalStore = globalThis as unknown as {
  __v2fyUsers?: Map<string, AppUser>;
};

function memoryUsers(): Map<string, AppUser> {
  if (!globalStore.__v2fyUsers) globalStore.__v2fyUsers = new Map();
  return globalStore.__v2fyUsers;
}

export function isValidCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  const calc = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(digits[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return calc(9) === Number(digits[9]) && calc(10) === Number(digits[10]);
}

interface UserRow {
  id: string;
  full_name: string;
  cpf: string;
  email: string;
  phone: string;
  created_at: string;
}

function fromRow(row: UserRow): AppUser {
  return {
    id: row.id,
    fullName: row.full_name,
    cpf: row.cpf,
    email: row.email,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

export async function createUser(input: {
  fullName: string;
  cpf: string;
  email: string;
  phone: string;
}): Promise<AppUser> {
  const cpf = input.cpf.replace(/\D/g, "");
  const email = input.email.trim().toLowerCase();
  const db = getSupabase();
  if (!db) {
    const existing = Array.from(memoryUsers().values()).find(
      (u) => u.email === email || u.cpf === cpf
    );
    if (existing) return existing;
    const user: AppUser = {
      id: `user-${Date.now()}`,
      fullName: input.fullName.trim(),
      cpf,
      email,
      phone: input.phone.trim(),
      createdAt: new Date().toISOString(),
    };
    memoryUsers().set(user.id, user);
    return user;
  }
  const { data: found, error: findErr } = await db
    .from("app_users")
    .select("*")
    .or(`email.eq.${email},cpf.eq.${cpf}`)
    .maybeSingle();
  if (findErr) throw new Error(`Erro ao buscar usuário: ${findErr.message}`);
  if (found) return fromRow(found as UserRow);

  const { data, error } = await db
    .from("app_users")
    .insert({
      full_name: input.fullName.trim(),
      cpf,
      email,
      phone: input.phone.trim(),
    })
    .select("*")
    .single();
  if (error) throw new Error(`Erro ao criar usuário: ${error.message}`);
  return fromRow(data as UserRow);
}

export async function findUserByEmail(email: string): Promise<AppUser | null> {
  const normalized = email.trim().toLowerCase();
  const db = getSupabase();
  if (!db) {
    return (
      Array.from(memoryUsers().values()).find((u) => u.email === normalized) ??
      null
    );
  }
  const { data, error } = await db
    .from("app_users")
    .select("*")
    .eq("email", normalized)
    .maybeSingle();
  if (error) throw new Error(`Erro ao buscar usuário: ${error.message}`);
  return data ? fromRow(data as UserRow) : null;
}
