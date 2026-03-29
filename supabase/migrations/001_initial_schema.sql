-- Heartbeat Phase 1 Schema
-- Tables: profiles, contacts, conversations
-- All with RLS enabled

-- ============================================
-- PROFILES
-- ============================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  pronouns TEXT,
  region TEXT CHECK (region IN ('north_sound', 'sw_wa', 'central', 'eastern', 'south_sound', 'seattle')),
  lab_date DATE,
  avatar_url TEXT,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  conversation_count INTEGER DEFAULT 0,
  streak_current INTEGER DEFAULT 0,
  streak_best INTEGER DEFAULT 0,
  role TEXT DEFAULT 'participant' CHECK (role IN ('participant', 'regional_lead', 'staff', 'super_admin')),
  action_network_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- ============================================
-- CONTACTS
-- ============================================
CREATE TABLE contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT,
  relationship TEXT NOT NULL CHECK (relationship IN ('family', 'friend', 'neighbor', 'coworker', 'community', 'other')),
  phone TEXT,
  email TEXT,
  city TEXT,
  zip_code TEXT,
  county TEXT,
  initial_attitude INTEGER CHECK (initial_attitude BETWEEN 1 AND 5),
  current_attitude INTEGER CHECK (current_attitude BETWEEN 1 AND 5),
  vote_likelihood TEXT CHECK (vote_likelihood IN ('yes', 'maybe', 'unlikely', 'unknown')),
  follow_up_planned BOOLEAN DEFAULT false,
  follow_up_date DATE,
  notes TEXT,
  action_network_synced BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own contacts" ON contacts
  FOR SELECT USING (participant_id = auth.uid());

CREATE POLICY "Staff see all contacts" ON contacts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin'))
  );

CREATE POLICY "Users insert own contacts" ON contacts
  FOR INSERT WITH CHECK (participant_id = auth.uid());

CREATE POLICY "Users update own contacts" ON contacts
  FOR UPDATE USING (participant_id = auth.uid());

-- ============================================
-- CONVERSATIONS
-- ============================================
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE NOT NULL,
  conversation_date DATE DEFAULT CURRENT_DATE,
  duration TEXT CHECK (duration IN ('under_5', 'five_to_10', 'ten_to_20', 'over_20')),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  phase_reached INTEGER CHECK (phase_reached BETWEEN 1 AND 5),
  messages_used TEXT[],
  deflections_encountered TEXT[],
  deflection_other TEXT,
  contact_attitude_after INTEGER CHECK (contact_attitude_after BETWEEN 1 AND 5),
  vote_likelihood_after TEXT CHECK (vote_likelihood_after IN ('yes', 'maybe', 'unlikely', 'didnt_ask')),
  what_worked TEXT,
  what_was_hard TEXT,
  follow_up_planned BOOLEAN DEFAULT false,
  points_awarded INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own conversations" ON conversations
  FOR SELECT USING (participant_id = auth.uid());

CREATE POLICY "Staff see all conversations" ON conversations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin'))
  );

CREATE POLICY "Users insert own conversations" ON conversations
  FOR INSERT WITH CHECK (participant_id = auth.uid());

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
