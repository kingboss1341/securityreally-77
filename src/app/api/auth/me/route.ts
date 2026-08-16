import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "77_security_super_secret_session_key_2026";
const DASHBOARD_PASSWORD = process.env.DASHBOARD_PASSWORD;

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("77_session")?.value;

    // If a session JWT exists, verify it
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        return NextResponse.json({
          authenticated: true,
          user: decoded.user,
        });
      } catch {
        return NextResponse.json({ authenticated: false, user: null });
      }
    }

    // If no DASHBOARD_PASSWORD is set (open access / demo mode), return demo admin
    if (!DASHBOARD_PASSWORD) {
      return NextResponse.json({
        authenticated: true,
        user: {
          id: "123456789012345678",
          username: "SecurityCommander",
          discriminator: "0001",
          global_name: "Commander Cyber",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          isDemo: true,
        },
      });
    }

    // If DASHBOARD_PASSWORD is set and no session exists, require authentication
    return NextResponse.json({ authenticated: false, user: null });
  } catch (error) {
    return NextResponse.json({ authenticated: false, user: null });
  }
}
