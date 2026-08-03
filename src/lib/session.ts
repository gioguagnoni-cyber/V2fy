"use client";

import { AppUser } from "./users";

const KEY = "v2fy_user";

/**
 * Sessão do cliente no navegador (MVP). Em produção, substituir por
 * autenticação real com senha/OAuth e cookies httpOnly.
 */
export function getSessionUser(): AppUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
}

export function setSessionUser(user: AppUser): void {
  window.localStorage.setItem(KEY, JSON.stringify(user));
}

export function clearSessionUser(): void {
  window.localStorage.removeItem(KEY);
}
