import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const redirectUri = process.env.DISCORD_REDIRECT_URI || "http://localhost:3000/api/auth/callback";

  if (!clientId || clientId === "your_discord_client_id") {
    // If client ID is not configured, redirect to main dashboard in demo mode
    return NextResponse.redirect(new URL("/?demo=true", request.url));
  }

  const scope = encodeURIComponent("identify guilds");
  const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_type=code&scope=${scope}&prompt=consent`;

  return NextResponse.redirect(discordAuthUrl);
}
