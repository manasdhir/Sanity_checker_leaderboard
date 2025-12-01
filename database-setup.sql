-- RARE-VISION 2026 Competition Database Setup
-- Complete SQL script to set up all required tables and configurations

-- =====================================================
-- 1. CREATE PARTICIPANTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS participants (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  token VARCHAR(255) NOT NULL UNIQUE,
  team_name VARCHAR(255)
);

-- Add indexes for participants table
CREATE INDEX IF NOT EXISTS idx_participants_email ON participants(email);
CREATE INDEX IF NOT EXISTS idx_participants_token ON participants(token);

-- =====================================================
-- 2. CREATE SCORES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS scores (
  id SERIAL PRIMARY KEY,
  participant_id INTEGER NOT NULL,
  token VARCHAR(255) NOT NULL,
  score DECIMAL(10, 8) NOT NULL,
  submission_data JSONB NOT NULL,
  videos_count INTEGER NOT NULL DEFAULT 0,
  total_events INTEGER NOT NULL DEFAULT 0,
  submission_id VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint
ALTER TABLE scores ADD CONSTRAINT fk_scores_participant
FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE CASCADE;

-- Add indexes for scores table (performance optimization)
CREATE INDEX IF NOT EXISTS idx_scores_participant_id ON scores(participant_id);
CREATE INDEX IF NOT EXISTS idx_scores_token ON scores(token);
CREATE INDEX IF NOT EXISTS idx_scores_score ON scores(score DESC);
CREATE INDEX IF NOT EXISTS idx_scores_created_at ON scores(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scores_submission_id ON scores(submission_id);

-- =====================================================
-- 3. CREATE UPDATE TRIGGER FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for scores table
DROP TRIGGER IF EXISTS update_scores_updated_at ON scores;
CREATE TRIGGER update_scores_updated_at
    BEFORE UPDATE ON scores
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 4. ENABLE ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 5. CREATE SECURITY POLICIES
-- =====================================================
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow all operations on participants" ON participants;
DROP POLICY IF EXISTS "Allow all operations on scores" ON scores;

-- Create policies for participants table
CREATE POLICY "Allow all operations on participants" ON participants
  FOR ALL USING (true);

-- Create policies for scores table
CREATE POLICY "Allow all operations on scores" ON scores
  FOR ALL USING (true);

-- =====================================================
-- 6. CREATE LEADERBOARD VIEW (OPTIONAL)
-- =====================================================
CREATE OR REPLACE VIEW leaderboard_view AS
WITH ranked_scores AS (
  SELECT
    s.*,
    p.email,
    p.team_name,
    ROW_NUMBER() OVER (PARTITION BY s.participant_id ORDER BY s.score DESC, s.created_at DESC) as rn
  FROM scores s
  JOIN participants p ON s.participant_id = p.id
)
SELECT
  ROW_NUMBER() OVER (ORDER BY score DESC, created_at ASC) as rank,
  participant_id,
  token,
  email,
  team_name,
  score,
  videos_count,
  total_events,
  submission_id,
  created_at
FROM ranked_scores
WHERE rn = 1
ORDER BY score DESC, created_at ASC;

-- =====================================================
-- 7. GRANT PERMISSIONS
-- =====================================================
GRANT ALL ON participants TO anon, authenticated;
GRANT ALL ON scores TO anon, authenticated;
GRANT ALL ON leaderboard_view TO anon, authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON SEQUENCE participants_id_seq TO anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE scores_id_seq TO anon, authenticated;

-- =====================================================
-- 8. INSERT SAMPLE DATA (FOR TESTING)
-- =====================================================
-- Insert sample participants for testing
INSERT INTO participants (email, token, team_name) VALUES
('team.alpha@stanford.edu', 'RARE2026_ALPHA_001', 'Team Alpha Vision'),
('team.beta@mit.edu', 'RARE2026_BETA_002', 'MedVision AI'),
('team.gamma@usp.br', 'RARE2026_GAMMA_003', 'DeepGastro'),
('team.delta@ox.ac.uk', 'RARE2026_DELTA_004', 'VCE Intelligence'),
('team.epsilon@u-tokyo.ac.jp', 'RARE2026_EPSILON_005', 'Neural Endoscopy'),
('demo@example.com', 'RARE2026_DEMO_999', 'Demo Team')
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- 9. VERIFICATION QUERIES
-- =====================================================
-- Uncomment to verify setup:
-- SELECT 'Participants table created' as status, count(*) as row_count FROM participants;
-- SELECT 'Scores table created' as status, count(*) as row_count FROM scores;
-- SELECT 'Sample participants inserted' as status, count(*) as sample_count FROM participants;

-- =====================================================
-- SETUP COMPLETE
-- =====================================================
-- The database is now ready for the RARE-VISION 2026 competition!
--
-- Next steps:
-- 1. Verify the tables were created successfully
-- 2. Test token validation with sample data
-- 3. Begin accepting real participant registrations
-- 4. Teams can now submit results using their tokens
--
-- Sample test token: RARE2026_DEMO_999
-- Sample test email: demo@example.com
