import type { NextRequest } from "next/server";

import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Public landing/community/shop remain open; user-only areas require session.
  matcher: ["/dashboard/:path*", "/profile/:path*", "/cart/:path*", "/chat/:path*"],
};
