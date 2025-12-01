# Database Setup Guide - RARE-VISION 2026

## Quick Setup

### 1. Run SQL Script

Copy and paste the entire `database-setup.sql` file into your Supabase SQL Editor and execute it.

### 2. Verify Setup

Check that both tables were created:

- `participants` (3 columns: id, email, token)
- `scores` (10 columns: id, participant_id, token, score, submission_data, etc.)

### 3. Test with Sample Data

The script automatically inserts 6 test participants including:

- `demo@example.com` with token `RARE2026_DEMO_999`

### 4. Environment Variables

Ensure your `.env` file contains:

```
NEXT_PUBLIC_PROJECT_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_API_KEY=your-anon-key-here
```

## Database Structure

### participants

- `id` (SERIAL PRIMARY KEY)
- `email` (VARCHAR UNIQUE)
- `token` (VARCHAR UNIQUE)
- `team_name` (VARCHAR, optional)

### scores

- `id` (SERIAL PRIMARY KEY)
- `participant_id` (INTEGER, FK to participants.id)
- `token` (VARCHAR)
- `score` (DECIMAL 10,8)
- `submission_data` (JSONB)
- `videos_count` (INTEGER)
- `total_events` (INTEGER)
- `submission_id` (VARCHAR UNIQUE)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Testing

1. Use token `RARE2026_DEMO_999` on the submit page
2. Upload a valid JSON file
3. Check the leaderboard updates
4. Verify data in Supabase dashboard

## Adding Real Participants

```sql
INSERT INTO participants (email, token, team_name) VALUES
('team@university.edu', 'RARE2026_TEAM_001', 'University Team Alpha');
```

That's it! Your database is ready for the competition.
