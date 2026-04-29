-- ─────────────────────────────────────────────────────────────
--  Smart Standup Bot — Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor → New Query
-- ─────────────────────────────────────────────────────────────

-- 1. Create the standups table
CREATE TABLE IF NOT EXISTS public.standups (
  id               uuid          DEFAULT gen_random_uuid() PRIMARY KEY,
  raw_input        text          NOT NULL CHECK (char_length(raw_input) >= 5),
  formatted_output text          NOT NULL,
  created_at       timestamptz   DEFAULT now() NOT NULL
);

-- 2. Add index for fast history queries (latest first)
CREATE INDEX IF NOT EXISTS standups_created_at_desc
  ON public.standups (created_at DESC);

-- 3. Enable Row-Level Security (RLS)
ALTER TABLE public.standups ENABLE ROW LEVEL SECURITY;

-- 4. Policy: Allow all reads (public history feed)
CREATE POLICY "Allow public read access"
  ON public.standups
  FOR SELECT
  USING (true);

-- 5. Policy: Allow inserts (service role only via API route)
--    The API uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS,
--    but this policy is here for completeness.
CREATE POLICY "Allow service role inserts"
  ON public.standups
  FOR INSERT
  WITH CHECK (true);

-- 6. Optional: Add a comment for documentation
COMMENT ON TABLE public.standups IS
  'Stores raw standup inputs and AI-generated structured summaries';

COMMENT ON COLUMN public.standups.raw_input IS
  'The unedited, raw daily update text entered by the user';

COMMENT ON COLUMN public.standups.formatted_output IS
  'AI-generated structured summary in Yesterday/Today/Blockers format';
