"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearSessionUser, getSessionUser } from "@/lib/session";
import { AppUser } from "@/lib/users";

const NAV = [
  { href: "/app", label: "Dashboard", icon: "📊" },
  { href: "/app/redes", label: "Redes conectadas", icon: "🔗" },
  { href: "/app/analise", label: "Análise", icon: "🔍" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AppUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const u = getSessionUser();
    if (!u) {
      router.replace("/signup");
      return;
    }
    setUser(u);
    setChecked(true);
  }, [router]);

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Carregando...
      </div>
    );
  }

  const logout = () => {
    clearSessionUser();
    router.replace("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-900/50 p-5">
        <Link href="/" className="mb-8 text-xl font-bold text-violet-400">
          V2fy
        </Link>
        <nav className="flex-1 space-y-1">
          {NAV.map((item) => {
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-violet-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-800 pt-4">
          <p className="truncate text-sm font-semibold text-white">
            {user?.fullName}
          </p>
          <p className="mb-3 truncate text-xs text-slate-400">{user?.email}</p>
          <button
            onClick={logout}
            className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Sair
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
