import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token } = body;

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    // Query participants table in Supabase
    const { data: participant, error } = await supabase
      .from("participants")
      .select("id, email, token, team_name")
      .eq("token", token.trim())
      .single();

    if (error || !participant) {
      return NextResponse.json(
        { error: "Invalid token. Please check your registration token." },
        { status: 404 },
      );
    }

    // Return team information
    return NextResponse.json({
      success: true,
      team: {
        participant_id: participant.id,
        email: participant.email,
        token: participant.token,
        team_name: participant.team_name,
      },
    });
  } catch (error) {
    console.error("Token validation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
