import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "77_security_super_secret_session_key_2026";
const DASHBOARD_PASSWORD = process.env.DASHBOARD_PASSWORD || "kingboss.13";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const password = String(body.password || "").trim();

    if (!password || password !== DASHBOARD_PASSWORD) {
      return NextResponse.json(
        { success: false, error: "Password-ka waa khaldan yahay. Fadlan isku day mar kale." },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      {
        user: {
          id: "admin-local",
          username: "SecurityAdmin",
          global_name: "Security Administrator",
          isAdmin: true,
          authMethod: "password",
        },
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({
      success: true,
      message: "Dashboard access granted",
      user: {
        id: "admin-local",
        username: "SecurityAdmin",
        global_name: "Security Administrator",
        isAdmin: true,
      },
    });

    // Set cookie directly on the outgoing response so the browser reliably stores it.
    response.cookies.set("77_session", token, {
      httpOnly: true,
      secure: request.url.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
