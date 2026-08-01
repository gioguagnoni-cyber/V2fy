import { NextResponse } from "next/server";
import { listPlatforms } from "@/lib/platforms/registry";

export async function GET() {
  return NextResponse.json(listPlatforms());
}
