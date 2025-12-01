import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_PROJECT_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_API_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Types for database tables
export interface Participant {
  id: number;
  email: string;
  token: string;
  team_name?: string;
}

export interface Score {
  id: number;
  participant_id: number;
  token: string;
  score: number;
  submission_data: Record<string, unknown>;
  created_at: string;
  videos_count: number;
  total_events: number;
  submission_id: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  problemsSolved: number;
  avatar: string;
  token?: string;
  submission_id?: string;
  created_at?: string;
}
