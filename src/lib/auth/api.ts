import { NextResponse } from "next/server";
import type { AuthUser } from "@/lib/auth/constants";
import { requireCurrentUser } from "@/lib/auth/session";

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function withAuth(
  handler: (user: AuthUser) => Promise<NextResponse>,
): Promise<NextResponse> {
  try {
    const user = await requireCurrentUser();
    return await handler(user);
  } catch {
    return unauthorizedResponse();
  }
}
