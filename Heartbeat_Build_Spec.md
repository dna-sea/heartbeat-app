# Heartbeat — Leadership Lab Field Intelligence Platform

## Product Specification & Technical Architecture

**Version:** 1.0 · March 2026
**Stack:** React 18 (Vite) + Supabase (Auth, Database, Realtime, Edge Functions, Storage) + TailwindCSS
**Deployment:** Vercel · PWA · QR code access from printed handouts
**Integration:** Action Network (CRM of record) via REST API
**Domain:** heartbeat.nohateinwa.org (or subdomain of gjleagueaction.org)

---

## What This App Does

Heartbeat is a mobile-first web application for the No Hate in WA State ballot measure campaign (opposing IL26-001 and IL26-638 in the November 2026 Washington State election). It turns every Leadership Lab participant into a field intelligence node.

**Five strategic functions:**

1. **Conversation Logging** — Participants report each conversation: who they talked to, how it went, what worked, what didn't, and the contact's current attitude toward the ballot measures.
2. **Message Intelligence** — Structured data on which key messages land, which deflectors are needed most, and what new objections are emerging. Feeds directly into campaign messaging updates.
3. **Peer Support** — A conversation feed where participants share wins, ask for coaching, and encourage each other. Moderated by campaign staff.
4. **Gamification & Motivation** — Points system that rewards conversation depth and quality (not just volume), with leaderboards, badges, and milestone celebrations.
5. **GOTV Data Pipeline** — Every logged contact becomes a voter contact record with name, location, attitude score, and follow-up potential. Syncs to Action Network for September–November GOTV operations.

---

## Brand System

Use the GJLA (Gender Justice League Action) brand system throughout:

- **Navy (primary):** `#1B2A4A`
- **Navy Mid:** `#243560`
- **Gold (accent/CTA):** `#E8A020`
- **Gold Light:** `#F5C153`
- **Teal (programs/positive):** `#1D7A6E`
- **Teal Light:** `#2A9E90`
- **Off-White (backgrounds):** `#F5F4F0`
- **Dark Gray (body text):** `#2D2D2D`
- **Mid Gray (captions):** `#6B7280`
- **Light Gray (borders):** `#E5E7EB`
- **Alert Red (warnings only):** `#C0392B`
- **NHWS Crimson (campaign accent):** `#A3143A`

**Typography:** Georgia (serif) for headlines/display. system-ui or Inter for body/UI. Gold uppercase letter-spaced labels for eyebrow/category text.

**Tone:** Warm, optimistic, encouraging. This is a tool that makes people feel supported, not surveilled. Every UI element should reinforce that participants are the heart of the campaign.

---

## User Roles & Permissions

| Role | Access | Description |
|------|--------|-------------|
| `participant` | Standard | Leadership Lab attendee. Logs conversations, views own data, earns points, participates in community feed. Can only see own contacts and conversation history. |
| `regional_lead` | Elevated | Trained volunteer leader for a geographic region. Can see aggregate stats for their region, moderate community feed, flag participants needing coaching. |
| `staff` | Admin | Campaign team (Danni, Sept, designated staff). Full dashboard: all conversation data, message intelligence, voter contact exports, leaderboard management, moderation, Action Network sync. |
| `super_admin` | System | Technical admin. Database management, user role assignment, API keys, system config. 1–2 people max. |

**Authentication:** Supabase Auth with magic link (email-based, no password). Participants sign up with the email they provided at the Leadership Lab. Campaign staff can also invite users directly. Optional: Google OAuth as secondary method.

---

## Core Features

### A. Onboarding & Profile

- Magic link login via email
- Profile creation:
  - `display_name` (required)
  - `pronouns` (optional)
  - `region` (required, dropdown: North Sound, SW WA, Central, Eastern, South Sound, Seattle)
  - `lab_date` (which Leadership Lab they attended)
  - `avatar_url` (optional photo upload to Supabase Storage, 2MB max)
- **"My List of 10"** — participants enter the 10 people from their Leadership Lab worksheet:
  - `first_name` (required)
  - `last_name` (optional)
  - `relationship` (dropdown: family, friend, neighbor, coworker, community, other)
  - `phone` (optional)
  - `city` (optional)
  - `zip_code` (optional)
  - `initial_notes` (optional free text)
- Quick tutorial overlay on first login explaining the app flow (dismissible, shows once)

### B. Conversation Logger (The Core Loop)

This is the primary screen participants use in the field. **Designed for one-handed mobile use.** Must be completable in under 90 seconds. Every field is a tap/select or short text. No required long-form text.

**Conversation Entry Form Fields:**

| Field | Type | Options/Notes |
|-------|------|---------------|
| Who did you talk to? | Select from My List + "Add New" | Pre-populated from participant's contact list |
| When? | Date picker | Auto-fills today, editable |
| How long? | Quick-select pills | `< 5 min` / `5–10 min` / `10–20 min` / `20+ min` |
| How did it go? | 5-point emoji scale | ⭐ rating from "difficult" to "breakthrough" |
| What phase did you reach? | 1–5 select with labels | Maps to five-phase conversation model: 1=Opened with Curiosity, 2=Went Deeper, 3=Shared My Story, 4=Connected Experiences, 5=Closed with Respect |
| Which key messages did you use? | Multi-select checkboxes | `KM1: Forces Outings` / `KM2: Genital Exams` / `KM3: Out-of-State Funder` / `Other` |
| Did you encounter a deflection? | Multi-select checkboxes | `Fairness in sports` / `Parents' rights` / `Schools hiding things` / `Why should I care` / `Other` (with free text for "Other") |
| Their current attitude? | 5-point scale | `Firmly Opposed` / `Leaning Opposed` / `Unsure-Persuadable` / `Leaning Supportive` / `Firmly Supportive` |
| Would they vote NO? | Select | `Yes` / `Maybe` / `Unlikely` / `Didn't ask` |
| What worked? | Text (optional) | Encourage but don't require. This is the richest qualitative data source. |
| What was hard? | Text (optional) | Surfaces coaching needs and new objections |
| Follow up? | Toggle | `Plan to talk to them again?` Yes/No/Maybe |

**After submission:** Celebratory animation (confetti, points awarded display), then return to dashboard or "Log another?" prompt.

### C. Contact Profile & History

Each contact on the participant's list gets a profile page:

- Name, relationship, location, phone (if provided)
- **Attitude trajectory chart** — line chart showing movement on the 5-point scale across conversations over time
- Full conversation history with timestamps
- Follow-up reminders (if participant marked "yes")
- Private notes field
- Quick action: "Log a conversation with [name]" button

### D. Participant Dashboard ("My Heartbeat")

The home screen after login. Shows:

- **Stats row:** Total conversations / Contacts reached / Average conversation length
- **Points & Level:** Current points balance, level badge, progress bar to next level
- **Streak tracker:** Consecutive weeks with a logged conversation (flame icon)
- **Attitude shift summary:** "X of your contacts have moved positively since your first conversation"
- **Quick actions:** Log a Conversation / View My List / Community Feed
- **Upcoming follow-up reminders** (contacts where follow_up_planned = true)
- **Recent badge earned** (if any)

### E. Community Feed (Peer Support)

**Three channels** — implemented as filtered views of the same `community_posts` table:

#### 1. Wins & Breakthroughs (`channel: 'wins'`)
Participants share moments where a conversation shifted. Encouraged format: "I talked to [relationship], and the moment that changed was when [thing happened]." Staff can pin exemplary posts. Reactions only (heart, fist, star, fire) — no thumbs-down or negative reactions.

#### 2. Coaching Corner (`channel: 'coaching'`)
Participants ask for help: "My uncle said [X] and I didn't know how to respond." Staff and regional leads reply. **This channel doubles as a real-time source of new objections the campaign needs to address.**

#### 3. Campaign Updates (`channel: 'updates'`)
Staff-only posting. New messaging guidance, upcoming events, strategy updates, shout-outs. Participants can react but not post.

**Moderation:**
- Staff and regional leads can hide posts
- Posts that reveal identifying contact information are flagged (regex check for phone number patterns, email patterns)
- Prompt user to remove PII before posting if detected
- Participants can report posts

**Realtime:** Use Supabase Realtime subscriptions so new posts appear live without refresh.

### F. Leaderboard

Three views:

1. **Statewide Top 20** — All participants ranked by total points
2. **My Region** — Participants in same region (healthy local competition)
3. **This Week** — Points earned in current week only (new participants can compete immediately)

Display: Rank, display name, level badge emoji, total points, number of conversations.
**No contact-level data visible on leaderboard.**

---

## Data Model (Supabase PostgreSQL)

All tables use UUID primary keys. Row-Level Security (RLS) enforced on every table.

### `profiles`

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  display_name TEXT NOT NULL,
  pronouns TEXT,
  region TEXT NOT NULL CHECK (region IN ('north_sound', 'sw_wa', 'central', 'eastern', 'south_sound', 'seattle')),
  lab_date DATE,
  avatar_url TEXT,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak_current INTEGER DEFAULT 0,
  streak_best INTEGER DEFAULT 0,
  role TEXT DEFAULT 'participant' CHECK (role IN ('participant', 'regional_lead', 'staff', 'super_admin')),
  action_network_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### `contacts`

```sql
CREATE TABLE contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES profiles(id) NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT,
  relationship TEXT NOT NULL CHECK (relationship IN ('family', 'friend', 'neighbor', 'coworker', 'community', 'other')),
  phone TEXT,                    -- encrypted at rest via Supabase Vault if available
  email TEXT,
  city TEXT,
  zip_code TEXT,
  county TEXT,
  initial_attitude INTEGER CHECK (initial_attitude BETWEEN 1 AND 5),
  current_attitude INTEGER CHECK (current_attitude BETWEEN 1 AND 5),
  vote_likelihood TEXT CHECK (vote_likelihood IN ('yes', 'maybe', 'unlikely', 'unknown')),
  follow_up_planned BOOLEAN DEFAULT false,
  follow_up_date DATE,
  notes TEXT,                    -- private to participant
  action_network_synced BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### `conversations`

```sql
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_id UUID REFERENCES profiles(id) NOT NULL,
  contact_id UUID REFERENCES contacts(id) NOT NULL,
  conversation_date DATE DEFAULT CURRENT_DATE,
  duration TEXT CHECK (duration IN ('under_5', 'five_to_10', 'ten_to_20', 'over_20')),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  phase_reached INTEGER CHECK (phase_reached BETWEEN 1 AND 5),
  messages_used TEXT[],          -- array: ['km1_outings', 'km2_exams', 'km3_funder', 'other']
  deflections_encountered TEXT[],-- array: ['fairness_sports', 'parents_rights', 'schools_hiding', 'why_care', 'other']
  deflection_other TEXT,         -- free text for new objections
  contact_attitude_after INTEGER CHECK (contact_attitude_after BETWEEN 1 AND 5),
  vote_likelihood_after TEXT CHECK (vote_likelihood_after IN ('yes', 'maybe', 'unlikely', 'didnt_ask')),
  what_worked TEXT,
  what_was_hard TEXT,
  follow_up_planned BOOLEAN DEFAULT false,
  points_awarded INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### `community_posts`

```sql
CREATE TABLE community_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('wins', 'coaching', 'updates')),
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  is_hidden BOOLEAN DEFAULT false,
  hidden_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### `community_reactions`

```sql
CREATE TABLE community_reactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  reaction TEXT NOT NULL CHECK (reaction IN ('heart', 'fist', 'star', 'fire')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(post_id, user_id, reaction)
);
```

### `badges`

```sql
CREATE TABLE badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,            -- e.g., "First Conversation", "Deep Listener"
  description TEXT NOT NULL,
  icon TEXT NOT NULL,            -- emoji or icon identifier
  points_required INTEGER,
  condition_key TEXT,            -- machine-readable: 'conversations_gte_1', 'avg_phase_gte_4', etc.
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### `user_badges`

```sql
CREATE TABLE user_badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  badge_id UUID REFERENCES badges(id) NOT NULL,
  awarded_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, badge_id)
);
```

### Row-Level Security Policies

```sql
-- Participants see only their own data
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own contacts" ON contacts
  FOR SELECT USING (participant_id = auth.uid());
CREATE POLICY "Users insert own contacts" ON contacts
  FOR INSERT WITH CHECK (participant_id = auth.uid());
CREATE POLICY "Users update own contacts" ON contacts
  FOR UPDATE USING (participant_id = auth.uid());

-- Staff sees all
CREATE POLICY "Staff see all contacts" ON contacts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin'))
  );

-- Same pattern for conversations table
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own conversations" ON conversations
  FOR SELECT USING (participant_id = auth.uid());
CREATE POLICY "Users insert own conversations" ON conversations
  FOR INSERT WITH CHECK (participant_id = auth.uid());
CREATE POLICY "Staff see all conversations" ON conversations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin'))
  );

-- Community posts visible to all authenticated users
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users see non-hidden posts" ON community_posts
  FOR SELECT USING (is_hidden = false);
CREATE POLICY "Staff see all posts including hidden" ON community_posts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('staff', 'super_admin', 'regional_lead'))
  );
CREATE POLICY "Users insert own posts" ON community_posts
  FOR INSERT WITH CHECK (author_id = auth.uid());
-- Staff-only for 'updates' channel enforced at application level

-- Profiles: users see all display info, edit only own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone sees profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());
```

---

## Gamification & Points System

### Design Principle

**The points system rewards depth and quality, not just volume.** The persuasion science driving this campaign shows that a single deep conversation is worth more than ten surface-level mentions. The gamification must reinforce that truth.

### Points Structure

| Action | Points | Rationale |
|--------|--------|-----------|
| Log a conversation (any length) | 10 | Base reward for participation |
| Conversation lasted 10+ minutes | +15 bonus | Rewards depth over brevity |
| Conversation lasted 20+ minutes | +25 bonus | Deep canvass territory |
| Reached Phase 3+ (shared your story) | +10 bonus | Went beyond listening to vulnerability |
| Reached Phase 4–5 (connected + closed) | +15 bonus | Full method execution |
| Contact attitude improved since last conversation | +20 bonus | Measurable persuasion |
| Contact moved to "Would vote NO" | +30 bonus | GOTV conversion |
| Logged a new deflection ("Other" text) | +10 bonus | Field intelligence value |
| Wrote a detailed "What worked" (50+ chars) | +5 bonus | Qualitative data contribution |
| Posted in Wins & Breakthroughs | +5 | Community contribution |
| Posted a coaching question | +5 | Normalizes asking for help |
| 7-day conversation streak | +50 bonus | Sustained engagement |
| Follow-up with same contact (2nd+ conversation) | +15 bonus | Relational deepening |
| Completed all 10 contacts on their list | +100 bonus | List completion milestone |

### Points Calculation

Implement as a Supabase Edge Function triggered on conversation INSERT. The function:

1. Calculates base points (10)
2. Adds duration bonus based on `duration` field
3. Adds phase bonus based on `phase_reached`
4. Checks if contact's `current_attitude` improved vs their previous conversation (query `conversations` table for prior records with same `contact_id`)
5. Checks if `vote_likelihood_after` = 'yes' and prior was not 'yes'
6. Checks `deflection_other` is non-null (new objection)
7. Checks `what_worked` length >= 50 chars
8. Checks if this is a follow-up (prior conversations exist for this contact)
9. Sums total, writes to `conversations.points_awarded`
10. Updates `profiles.points` (increment)
11. Checks badge conditions and awards any newly qualified badges

### Levels & Badges

| Level | Title | Points Threshold | Badge |
|-------|-------|-----------------|-------|
| 1 | Listener | 0 | 👂 First Steps |
| 2 | Conversation Starter | 50 | 💬 Opened a Door |
| 3 | Story Sharer | 150 | 💛 Vulnerable & Brave |
| 4 | Bridge Builder | 350 | 🌉 Making Connections |
| 5 | Community Champion | 600 | 🌟 Leading the Way |
| 6 | Heart Changer | 1000 | ❤️ Heart of the Campaign |
| 7 | Movement Maker | 1500+ | 🔥 This Is How We Win |

**Special badges** (condition-based, not just points):
- 🎯 **Sharpshooter** — 5+ conversations where attitude improved
- 🔄 **Relationship Builder** — 3+ follow-up conversations with the same contact
- 📝 **Field Reporter** — 10+ detailed "What worked" entries (50+ chars)
- 🆘 **Coach Seeker** — Posted 3+ coaching questions (normalizes vulnerability)
- 📋 **List Complete** — Talked to all 10 people on their list

---

## Action Network Integration

Action Network remains the CRM of record. Heartbeat complements AN by feeding field-collected voter contact data into the AN ecosystem.

### Sync Strategy

- **Direction:** Heartbeat → Action Network (one-way push)
- **Trigger:** Nightly batch sync via Supabase Edge Function (cron) + AN REST API
- **What syncs:** Every contact with an email OR phone number
- **AN endpoint:** `POST /api/v2/people` (Action Network OSDI People endpoint)
- **Deduplication:** Match on email first, then phone + name. If contact exists in AN, enrich the existing record.
- **Custom fields pushed:**
  - `heartbeat_attitude_score` (integer 1-5)
  - `heartbeat_vote_likelihood` (text)
  - `heartbeat_last_conversation_date` (date)
  - `heartbeat_participant_region` (text)
  - `heartbeat_conversation_count` (integer)
  - `heartbeat_source` ("leadership_lab_field")
- **Tags applied:**
  - `heartbeat_field_contact`
  - `heartbeat_persuadable` (attitude >= 3)
  - `heartbeat_gotv_target` (vote_likelihood = 'yes' OR 'maybe')
  - `heartbeat_{region}` (e.g., `heartbeat_north_sound`)
  - `heartbeat_follow_up_planned`
- **After sync:** Set `contacts.action_network_synced = true` and store AN person ID in a new field

### Environment Variable

```
ACTION_NETWORK_API_KEY=your_an_api_key_here
```

Store in Supabase Edge Function secrets, never in client code.

---

## GOTV Data Pipeline

Every conversation logged creates or enriches a voter contact record that feeds fall GOTV:

**Funnel:** Leadership Lab → List of 10 → Conversations → Attitude Tracking → Persuadable ID → GOTV Targeting

Contacts marked "Leaning Supportive" or "Firmly Supportive" with vote likelihood "Yes" or "Maybe" automatically enter the GOTV target list.

### Staff Export Dashboard

Campaign staff can filter and export voter contact data by:
- Region, county, zip code
- Attitude score range (e.g., 3+ only)
- Vote likelihood
- Follow-up status
- Has email / has phone

**Export formats:** CSV download (for AN import, VAN matching, or coalition sharing)

**Map view:** Contacts plotted by zip code with attitude color-coding:
- Red (1-2: opposed)
- Yellow (3: persuadable)
- Green (4-5: supportive)

---

## Mobile UX Requirements

### Progressive Web App (PWA)

- Installable to home screen (iOS and Android)
- `manifest.json` with Heartbeat branding, navy theme color, gold accent
- Service worker via Workbox for:
  - Offline conversation drafting (IndexedDB cache, sync on reconnect)
  - Asset caching (app shell)
  - Push notification support (for badge awards, streak reminders, community replies)

### QR Code Access

A unique QR code printed on every Leadership Lab handout points to the app URL. First scan triggers signup flow.

### Mobile-First Design

- All primary actions reachable within 2 taps from home screen
- **Bottom navigation bar:** Home (dashboard) / Log (conversation entry) / Community (feed) / Me (profile + leaderboard)
- Conversation logger: large tap targets (minimum 44px), swipe-friendly selectors, no small checkboxes
- Dark mode support
- Quick-log shortcut: long-press on a contact from My List goes directly to conversation form for that person
- Pull-to-refresh on dashboard and community feed

### Responsive Breakpoints

- Mobile (default): 320–480px — single column, bottom nav
- Tablet: 481–1024px — two-column where appropriate
- Desktop: 1025px+ — full staff dashboard with sidebar nav, data tables, map view

---

## Privacy, Compliance & Data Security

### Data Classification

| Data Type | Classification | Access |
|-----------|---------------|--------|
| Participant profiles, conversations, community posts | Standard | Supabase Auth + RLS |
| Voter contact data (names, phones, addresses) | Sensitive | Encrypted at rest, participant + staff only |
| Attitude and vote likelihood scores | Campaign-sensitive | Never displayed publicly, staff only in aggregate |

### Consent

Signup flow includes clear data use notice:

> "Conversation data and contact information you enter will be used by the No Hate in WA State campaign to support voter outreach and get-out-the-vote operations. Your personal conversation notes are visible only to you and campaign staff."

Users must accept before account creation.

### Additional Privacy Rules

- Participants can request data export or account deletion
- Community feed posts flagged if they contain phone number or email patterns (regex: `/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/`, `/\b[\w.-]+@[\w.-]+\.\w+\b/`)
- No user can DELETE records (soft-delete only via `is_hidden`)
- All queries logged for audit trail

### PDC Compliance

Public-facing pages (login, signup) require PDC disclosure:
> "Paid for by No Hate in WA State · PO Box 21961, Seattle, WA 98111 · Top 5 Contributors: SEIU 775 Ballot Fund, ACLU of Washington, Washington Education Association, Gender Justice League, Pro-Choice Washington"

Internal pages (behind auth) include organizational attribution but don't require the full disclosure.

---

## Technical Architecture

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | React 18 + Vite + TailwindCSS + React Router | PWA with Workbox service worker |
| Backend | Supabase | No separate server needed |
| Auth | Supabase Auth | Magic link (email). Optional Google OAuth. |
| Database | Supabase PostgreSQL | RLS on all tables |
| Realtime | Supabase Realtime | Subscriptions for community feed |
| Edge Functions | Supabase Edge Functions (Deno) | Points calc, badge check, AN sync cron |
| Storage | Supabase Storage | Profile photos (public bucket, 2MB max) |
| Hosting | Vercel | Free tier sufficient for MVP |
| Monitoring | Supabase dashboard + Vercel analytics | Sentry for error tracking (free tier) |
| Charts | Recharts or Chart.js | Attitude trajectory charts, staff analytics |

### Key Technical Decisions

- **PWA over native:** No App Store approval, instant updates, QR code goes directly to web app. PWA provides installability, offline, and push notifications.
- **Supabase over Firebase:** PostgreSQL gives relational data modeling (critical for conversation→contact→participant relationships). RLS is native. Edge Functions handle AN sync without separate backend. Free tier: 500MB database, 50K auth users.
- **Magic link over password:** Participant population has varying technical comfort. Magic links are one-tap from email. Zero password support burden.
- **Vite over Next.js:** This is a client-side app with Supabase backend. No SSR needed. Vite is faster to build with and deploy as static to Vercel.

---

## Project Structure

```
heartbeat/
├── public/
│   ├── manifest.json
│   ├── sw.js
│   └── icons/                   # PWA icons (192, 512)
├── src/
│   ├── main.jsx
│   ├── App.jsx                  # Router + auth context
│   ├── lib/
│   │   ├── supabase.js          # Supabase client init
│   │   ├── points.js            # Points calculation logic (mirrors Edge Function)
│   │   └── constants.js         # Enums, badge definitions, region list
│   ├── hooks/
│   │   ├── useAuth.js           # Auth state + profile
│   │   ├── useContacts.js       # CRUD for participant's contacts
│   │   ├── useConversations.js  # CRUD + stats
│   │   ├── useCommunity.js      # Posts + reactions + realtime
│   │   ├── useLeaderboard.js    # Leaderboard queries
│   │   └── useBadges.js         # Badge checks + user badges
│   ├── components/
│   │   ├── layout/
│   │   │   ├── BottomNav.jsx
│   │   │   ├── Header.jsx
│   │   │   └── StaffSidebar.jsx
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   └── OnboardingFlow.jsx
│   │   ├── dashboard/
│   │   │   ├── MyHeartbeat.jsx  # Main participant dashboard
│   │   │   ├── StatsRow.jsx
│   │   │   ├── StreakTracker.jsx
│   │   │   └── FollowUpReminders.jsx
│   │   ├── conversations/
│   │   │   ├── ConversationLogger.jsx  # The core form
│   │   │   ├── ConversationHistory.jsx
│   │   │   └── AttitudeChart.jsx       # Recharts line chart
│   │   ├── contacts/
│   │   │   ├── ContactList.jsx         # "My List of 10"
│   │   │   ├── ContactProfile.jsx
│   │   │   └── AddContactForm.jsx
│   │   ├── community/
│   │   │   ├── CommunityFeed.jsx
│   │   │   ├── PostCard.jsx
│   │   │   ├── NewPostForm.jsx
│   │   │   └── ReactionBar.jsx
│   │   ├── gamification/
│   │   │   ├── PointsDisplay.jsx
│   │   │   ├── BadgeGrid.jsx
│   │   │   ├── Leaderboard.jsx
│   │   │   └── LevelProgress.jsx
│   │   └── staff/
│   │       ├── StaffDashboard.jsx
│   │       ├── MessageIntelligence.jsx
│   │       ├── VoterExport.jsx
│   │       └── ModerationPanel.jsx
│   ├── pages/
│   │   ├── Home.jsx             # Routes to dashboard or login
│   │   ├── Login.jsx
│   │   ├── Onboarding.jsx
│   │   ├── Dashboard.jsx
│   │   ├── LogConversation.jsx
│   │   ├── MyContacts.jsx
│   │   ├── ContactDetail.jsx
│   │   ├── Community.jsx
│   │   ├── Profile.jsx
│   │   ├── Leaderboard.jsx
│   │   └── staff/
│   │       ├── AdminDashboard.jsx
│   │       ├── Intelligence.jsx
│   │       └── Export.jsx
│   └── styles/
│       └── tailwind.css
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # All CREATE TABLE + RLS from above
│   ├── functions/
│   │   ├── calculate-points/       # Triggered on conversation insert
│   │   ├── check-badges/           # Triggered on points update
│   │   ├── sync-action-network/    # Nightly cron
│   │   └── update-streaks/         # Weekly cron
│   └── seed.sql                    # Badge definitions, test data
├── package.json
├── vite.config.js
├── tailwind.config.js
├── vercel.json
└── .env.local                      # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
```

---

## Phased Build Plan

### Phase 1: MVP (1–2 weeks)

Deploy before the first follow-up check-in with Bellingham Leadership Lab participants.

- [ ] Supabase project setup: database schema, RLS policies, auth config
- [ ] React app scaffold: Vite + Tailwind + Supabase client + React Router
- [ ] Magic link auth flow (login + signup)
- [ ] Profile creation + region selection
- [ ] "My List of 10" — add/edit contacts
- [ ] Conversation Logger (full form)
- [ ] Participant dashboard (My Heartbeat) with basic stats
- [ ] Points calculation (Edge Function on conversation insert)
- [ ] Basic leaderboard (statewide)
- [ ] PWA manifest + service worker for installability
- [ ] Deploy to Vercel with custom domain
- [ ] Generate QR code for handouts

### Phase 2: Community + Intelligence (Weeks 3–4)

- [ ] Community feed (three channels with Supabase Realtime)
- [ ] Reaction system
- [ ] Moderation tools (hide post, PII detection)
- [ ] Badge system with automated awarding
- [ ] Regional leaderboard + weekly leaderboard
- [ ] Staff dashboard: message intelligence (which KMs land, top deflections, attitude trends)
- [ ] Push notifications (badge awards, streak reminders, community replies)
- [ ] Attitude trajectory chart on contact profiles

### Phase 3: GOTV Pipeline (Weeks 5–8)

- [ ] Action Network nightly sync (Edge Function cron)
- [ ] Staff export dashboard with filters
- [ ] Map view of contacts by zip code with attitude color-coding
- [ ] Follow-up reminder system
- [ ] GOTV mode toggle (September: shift UI to "remind contacts to vote")
- [ ] Dark mode
- [ ] Offline conversation drafting with sync-on-reconnect

### Phase 4: Scale & Optimize (Ongoing)

- [ ] Train-the-trainer flag (Level 5+ participants)
- [ ] A/B message testing for staff
- [ ] Analytics dashboard (trends, heat maps, message effectiveness)
- [ ] Post-election data archival and report generation

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Participant adoption | 70%+ of Lab attendees create accounts | Signups / Lab attendance |
| Weekly active users | 40%+ log 1+ conversation/week | WAU / total users |
| Total conversations logged | 2,000+ by Election Day | SUM of conversation records |
| Unique voter contacts | 1,500+ with attitude data | DISTINCT contact records |
| GOTV targets generated | 500+ supportive + willing to vote NO | Filtered export count |
| Conversation depth | 60%+ reach Phase 3+ | AVG(phase_reached) >= 3 |
| Positive attitude movement | 30%+ contacts improve 1+ point | Contacts with positive delta |
| Community engagement | 50%+ active users post/react weekly | Weekly engaged / WAU |
| Action Network sync rate | 90%+ contacts with email/phone synced | Synced / eligible |
| Participant retention | 50%+ still active 8 weeks post-Lab | Active at week 8 / total |

---

## Environment Variables

```env
# Client-side (prefixed with VITE_)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Server-side (Supabase Edge Function secrets)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ACTION_NETWORK_API_KEY=your-an-api-key
```

---

## Notes for Claude Code

- Start with Phase 1 MVP. Get auth + contacts + conversation logger + dashboard + leaderboard working first.
- Use Tailwind with the GJLA brand colors defined as CSS custom properties in `tailwind.config.js`.
- The conversation logger form is the most important component. Optimize for mobile one-handed use. Large touch targets, pill-style selectors, emoji rating scale.
- Test with mobile viewport throughout development — this is a mobile-first app.
- Supabase client should be initialized once in `lib/supabase.js` and imported everywhere.
- Auth state management via React context (`useAuth` hook).
- All database queries should use the Supabase JS client with proper error handling.
- Points calculation should be implemented both client-side (for immediate UI feedback) and server-side (Edge Function for authoritative calculation).
- The community feed uses Supabase Realtime — subscribe to `community_posts` table changes.
- For the staff dashboard, check user role before rendering admin routes.
