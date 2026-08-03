import { NextRequest, NextResponse } from "next/server";
import { createUser, findUserByEmail, isValidCpf } from "@/lib/users";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
  const cpf = typeof body?.cpf === "string" ? body.cpf : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";

  if (fullName.split(/\s+/).length < 2) {
    return NextResponse.json(
      { error: "Informe seu nome completo" },
      { status: 400 }
    );
  }
  if (!isValidCpf(cpf)) {
    return NextResponse.json({ error: "CPF inválido" }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "E-mail inválido" }, { status: 400 });
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return NextResponse.json({ error: "Telefone inválido" }, { status: 400 });
  }

  const user = await createUser({ fullName, cpf, email, phone });
  return NextResponse.json(user, { status: 201 });
}

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "Informe o e-mail" }, { status: 400 });
  }
  const user = await findUserByEmail(email);
  if (!user) {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
  }
  return NextResponse.json(user);
}
