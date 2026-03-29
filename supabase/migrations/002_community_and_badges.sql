-- Phase 2: Community Feed, Reactions, Badges
-- Tables: community_posts, community_reactions, badges, user_badges

-- ============================================
-- COMMUNITY POSTS
-- ============================================
CREATE TABLE community_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('wins', 'coaching', 'updates')),
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  is_hidden BOOLEAN DEFAULT false,
  hidden_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

-- All authenticated users see non-hidden posts
CREATE POLICY "Authenticated users see non-hidden posts" ON community_posts
  FOR SELECT USING (is_hidden = false);

-- Staff/regional leads see all posts including hidden
CREATE POLICY "Staff see all posts" ON community_posts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin', 'regional_lead'))
  );

-- Users can create posts
CREATE POLICY "Users insert own posts" ON community_posts
  FOR INSERT WITH CHECK (author_id = auth.uid());

-- Staff can update any post (pin/hide)
CREATE POLICY "Staff update posts" ON community_posts
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin', 'regional_lead'))
  );

-- ============================================
-- COMMUNITY REACTIONS
-- ============================================
CREATE TABLE community_reactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  reaction TEXT NOT NULL CHECK (reaction IN ('heart', 'fist', 'star', 'fire')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(post_id, user_id, reaction)
);

ALTER TABLE community_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone sees reactions" ON community_reactions
  FOR SELECT USING (true);

CREATE POLICY "Users insert own reactions" ON community_reactions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users delete own reactions" ON community_reactions
  FOR DELETE USING (user_id = auth.uid());

-- ============================================
-- BADGES
-- ============================================
CREATE TABLE badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  points_required INTEGER,
  condition_key TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone sees badges" ON badges
  FOR SELECT USING (true);

-- ============================================
-- USER BADGES
-- ============================================
CREATE TABLE user_badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE NOT NULL,
  awarded_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone sees user badges" ON user_badges
  FOR SELECT USING (true);

CREATE POLICY "System inserts user badges" ON user_badges
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================
-- SEED BADGES
-- ============================================
INSERT INTO badges (name, description, icon, points_required, condition_key) VALUES
  ('First Steps', 'Logged your first conversation', '👂', NULL, 'conversations_gte_1'),
  ('Opened a Door', 'Reached 50 points', '💬', 50, NULL),
  ('Vulnerable & Brave', 'Reached 150 points', '💛', 150, NULL),
  ('Making Connections', 'Reached 350 points', '🌉', 350, NULL),
  ('Leading the Way', 'Reached 600 points', '🌟', 600, NULL),
  ('Heart of the Campaign', 'Reached 1000 points', '❤️', 1000, NULL),
  ('This Is How We Win', 'Reached 1500 points', '🔥', 1500, NULL),
  ('Sharpshooter', '5+ conversations where attitude improved', '🎯', NULL, 'attitude_improved_gte_5'),
  ('Relationship Builder', '3+ follow-up conversations with same contact', '🔄', NULL, 'followups_same_contact_gte_3'),
  ('Field Reporter', '10+ detailed "What worked" entries', '📝', NULL, 'detailed_worked_gte_10'),
  ('Coach Seeker', 'Posted 3+ coaching questions', '🆘', NULL, 'coaching_posts_gte_3'),
  ('List Complete', 'Talked to all 10 people on your list', '📋', NULL, 'all_contacts_conversed');

-- Enable realtime for community posts
ALTER PUBLICATION supabase_realtime ADD TABLE community_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE community_reactions;
