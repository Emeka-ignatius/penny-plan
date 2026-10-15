import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "No authorization code" }, { status: 400 });
  }

  const client = new OAuth2Client({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    redirectUri: "http://localhost:3987/api/auth/callback",
  });

  try {
    const { tokens } = await client.getToken(code);
    console.log("New Tokens:", tokens);
    console.log("Tokens:", tokens);
    return NextResponse.redirect("http://localhost:3987/dashboard?success=true");
  } catch (error) {
    console.error("Token exchange error:", error);
    return NextResponse.json({ error: "Failed to exchange token" }, { status: 500 });
  }
}