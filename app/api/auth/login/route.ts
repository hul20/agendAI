import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    const appPassword = process.env.APP_PASSWORD;

    if (!appPassword) {
      return NextResponse.json({ error: "Authentication not configured." }, { status: 500 });
    }

    if (password === appPassword) {
      const token = await signToken({ authenticated: true });
      
      const response = NextResponse.json({ success: true });
      response.cookies.set("agendai_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: "/",
      });

      return response;
    } else {
      return NextResponse.json({ error: "Invalid password." }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}
