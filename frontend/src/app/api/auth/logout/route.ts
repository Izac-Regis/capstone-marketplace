import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/infrastructure/http/auth-cookie";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = new NextResponse(null, { status: 204 });
  clearAuthCookie(response);
  return response;
}
