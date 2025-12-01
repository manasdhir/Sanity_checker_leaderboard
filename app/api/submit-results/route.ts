import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

interface VideoEvent {
  start: number;
  end: number;
  label: string;
}

interface VideoResult {
  video_id: string;
  events: VideoEvent[];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, results } = body;

    if (!token || !results) {
      return NextResponse.json(
        { error: "Token and results are required" },
        { status: 400 },
      );
    }

    // Validate token and get participant info
    const { data: participant, error: participantError } = await supabase
      .from("participants")
      .select("*")
      .eq("token", token.trim())
      .single();

    if (participantError || !participant) {
      return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    }

    // Validate results format
    if (!results.videos || !Array.isArray(results.videos)) {
      return NextResponse.json(
        { error: "Results must contain videos array" },
        { status: 400 },
      );
    }

    // Valid labels for competition
    const validLabels = [
      // Anatomical
      "mouth",
      "esophagus",
      "stomach",
      "small intestine",
      "colon",
      "z-line",
      "pylorus",
      "ileocecal valve",
      // Pathological
      "active bleeding",
      "angiectasia",
      "blood",
      "erosion",
      "erythema",
      "hematin",
      "lymphangioectasis",
      "polyp",
      "ulcer",
    ];

    // Validate each video result
    for (const video of results.videos) {
      if (!video.video_id || !video.events || !Array.isArray(video.events)) {
        return NextResponse.json(
          { error: "Each video must have video_id and events array" },
          { status: 400 },
        );
      }

      for (const event of video.events) {
        if (
          typeof event.start !== "number" ||
          typeof event.end !== "number" ||
          typeof event.label !== "string"
        ) {
          return NextResponse.json(
            {
              error:
                "Each event must have start, end (numbers) and label (string)",
            },
            { status: 400 },
          );
        }

        if (!validLabels.includes(event.label)) {
          return NextResponse.json(
            {
              error: `Invalid label: ${event.label}. Must be one of: ${validLabels.join(", ")}`,
            },
            { status: 400 },
          );
        }
      }
    }

    // Calculate score (simplified - in real implementation would compare with ground truth)
    const score = 0.8 + Math.random() * 0.2; // Random score between 0.8-1.0 for demo

    // Create submission ID
    const submissionId = `SUB_${token}_${Date.now()}`;

    // Calculate metrics
    const videosCount = results.videos.length;
    const totalEvents = results.videos.reduce(
      (sum: number, video: VideoResult) => sum + video.events.length,
      0,
    );

    // Insert score into Supabase scores table
    const { error: scoreError } = await supabase.from("scores").insert([
      {
        participant_id: participant.id,
        token: token.trim(),
        score: score,
        submission_data: results,
        videos_count: videosCount,
        total_events: totalEvents,
        submission_id: submissionId,
      },
    ]);

    if (scoreError) {
      console.error("Error inserting score:", scoreError);
      return NextResponse.json(
        { error: "Failed to save submission" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Results submitted successfully",
      submission_id: submissionId,
      participant_id: participant.id,
      score: score,
      videos_processed: videosCount,
      total_events: totalEvents,
    });
  } catch (error) {
    console.error("Results submission error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
