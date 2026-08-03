import { NextRequest, NextResponse } from "next/server";
import { isPlatformId } from "@/lib/platforms/registry";
import { linkAccount, listAccounts } from "@/lib/store";

export async function GET() {
  return NextResponse.json(await listAccounts());
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const platform = body?.platform;
  const handle = typeof body?.handle === "string" ? body.handle.trim() : "";

  if (typeof platform !== "string" || !isPlatformId(platform)) {
    return NextResponse.json({ error: "Plataforma inválida" }, { status: 400 });
  }
  if (!handle) {
    return NextResponse.json({ error: "Informe o @usuário" }, { status: 400 });
  }

  const account = await linkAccount(platform, handle.replace(/^@/, ""));
  return NextResponse.json(account, { status: 201 });
}
