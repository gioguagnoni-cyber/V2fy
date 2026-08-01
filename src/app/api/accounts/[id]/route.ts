import { NextResponse } from "next/server";
import { unlinkAccount } from "@/lib/store";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const removed = await unlinkAccount(decodeURIComponent(params.id));
  if (!removed) {
    return NextResponse.json({ error: "Conta não encontrada" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
