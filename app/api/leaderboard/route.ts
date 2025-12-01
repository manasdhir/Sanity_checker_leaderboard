import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    // Get all scores with participant info
    const { data: scores, error } = await supabase
      .from("scores")
      .select(
        `
        *,
        participants(email, team_name)
      `,
      )
      .order("score", { ascending: false });

    if (error) {
      console.error("Error fetching scores:", error);
      return NextResponse.json(
        { error: "Failed to fetch leaderboard data" },
        { status: 500 },
      );
    }

    if (!scores || scores.length === 0) {
      return NextResponse.json({
        leaderboard: [],
      });
    }

    // Group by participant_id and get best score for each
    const participantBestScores: Record<number, Record<string, unknown>> = {};

    scores.forEach((score) => {
      const participantId = score.participant_id;
      if (
        !participantBestScores[participantId] ||
        (participantBestScores[participantId].score as number) < score.score
      ) {
        participantBestScores[participantId] = score;
      }
    });

    // Convert to leaderboard format and sort
    const leaderboardEntries = Object.values(participantBestScores)
      .sort(
        (a: Record<string, unknown>, b: Record<string, unknown>) =>
          (b.score as number) - (a.score as number),
      )
      .map((entry: Record<string, unknown>, index: number) => ({
        rank: index + 1,
        username:
          (entry.participants as { email?: string; team_name?: string } | null)
            ?.team_name ||
          (entry.participants as { email?: string; team_name?: string } | null)
            ?.email ||
          `Team ${entry.participant_id}`,
        score: Math.round((entry.score as number) * 1000), // Convert to points scale
        problemsSolved: (entry.videos_count as number) || 0,
        avatar: "🔬",
        token: entry.token as string,
        submission_id: entry.submission_id as string,
        timestamp: entry.created_at as string,
      }));

    return NextResponse.json({
      leaderboard: leaderboardEntries,
    });
  } catch (error) {
    console.error("Leaderboard API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
