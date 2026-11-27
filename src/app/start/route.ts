import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_HOME, type Role } from "@/lib/constants";

/** "Start your journey": parents go straight to the difficulty form; visitors sign up first and land on it afterwards. */
const FORM = "/parent/cases/new";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  const target = !user ? `/register?next=${encodeURIComponent(FORM)}` : user.role === "PARENT" ? FORM : ROLE_HOME[user.role as Role];
  return NextResponse.redirect(new URL(target, req.url));
}
