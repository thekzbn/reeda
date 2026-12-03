-- Reeda Research Platform schema
-- Separate from user documents, notes, and profiles.
-- Participant responses never store user_id, IP, session, or analytics identifiers.

CREATE TABLE IF NOT EXISTS public.research_studies (
  id integer PRIMARY KEY,
  title text NOT NULL,
  active_version text NOT NULL DEFAULT '1.2',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  closed_at timestamptz,
  scheduled_deletion_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.research_studies (id, title, active_version, status)
VALUES (1, 'Reading and Study Habits Survey', '1.2', 'open')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.researcher_roles (
  email text PRIMARY KEY CHECK (email = lower(btrim(email))),
  role text NOT NULL CHECK (role IN ('owner', 'researcher')),
  added_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.researcher_roles (email, role, added_by_email)
VALUES
  ('theawesomeadad@gmail.com', 'owner', 'system'),
  ('thekzbn.read@gmail.com', 'researcher', 'theawesomeadad@gmail.com'),
  ('thekzbn.dev@gmail.com', 'researcher', 'theawesomeadad@gmail.com'),
  ('kingzingadad@gmail.com', 'researcher', 'theawesomeadad@gmail.com')
ON CONFLICT (email) DO NOTHING;

CREATE OR REPLACE FUNCTION public.current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT lower(email) FROM auth.users WHERE id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.get_researcher_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT r.role
  FROM public.researcher_roles r
  WHERE r.email = public.current_user_email()
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_researcher()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.researcher_roles r
    WHERE r.email = public.current_user_email()
  )
$$;

CREATE OR REPLACE FUNCTION public.is_research_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.researcher_roles r
    WHERE r.email = public.current_user_email()
      AND r.role = 'owner'
  )
$$;

CREATE TABLE IF NOT EXISTS public.survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  study_id integer NOT NULL REFERENCES public.research_studies(id) ON DELETE CASCADE,
  questionnaire_version text NOT NULL DEFAULT '1.2',
  answers jsonb NOT NULL,
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  withdrawal_token_hash text NOT NULL UNIQUE,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS survey_responses_study_submitted_idx
  ON public.survey_responses (study_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.finding_memos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  study_id integer NOT NULL REFERENCES public.research_studies(id) ON DELETE CASCADE,
  finding_key text NOT NULL,
  content text NOT NULL DEFAULT '',
  updated_by_email text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (study_id, finding_key)
);

CREATE TABLE IF NOT EXISTS public.theme_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  study_id integer NOT NULL REFERENCES public.research_studies(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_by_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (study_id, name)
);

CREATE TABLE IF NOT EXISTS public.response_theme_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id uuid NOT NULL REFERENCES public.survey_responses(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  code_id uuid NOT NULL REFERENCES public.theme_codes(id) ON DELETE CASCADE,
  applied_by_email text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (response_id, question_id, code_id)
);

CREATE INDEX IF NOT EXISTS response_theme_tags_response_idx
  ON public.response_theme_tags (response_id, question_id);

CREATE TABLE IF NOT EXISTS public.researcher_visits (
  study_id integer NOT NULL REFERENCES public.research_studies(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (email = lower(btrim(email))),
  last_visited_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (study_id, email)
);

CREATE TABLE IF NOT EXISTS public.research_export_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  study_id integer NOT NULL REFERENCES public.research_studies(id) ON DELETE CASCADE,
  exported_by_email text NOT NULL,
  export_format text NOT NULL DEFAULT 'csv',
  response_count integer NOT NULL DEFAULT 0,
  exported_at timestamptz NOT NULL DEFAULT now()
);

-- Grants & RLS
GRANT SELECT, UPDATE ON public.research_studies TO authenticated;
GRANT ALL ON public.research_studies TO service_role;
ALTER TABLE public.research_studies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can read studies"
  ON public.research_studies FOR SELECT TO authenticated
  USING (public.is_researcher());

CREATE POLICY "Owners can update studies"
  ON public.research_studies FOR UPDATE TO authenticated
  USING (public.is_research_owner())
  WITH CHECK (public.is_research_owner());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.researcher_roles TO authenticated;
GRANT ALL ON public.researcher_roles TO service_role;
ALTER TABLE public.researcher_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can read researcher roles"
  ON public.researcher_roles FOR SELECT TO authenticated
  USING (email = public.current_user_email() OR public.is_researcher());

CREATE POLICY "Owners can manage researcher roles"
  ON public.researcher_roles FOR ALL TO authenticated
  USING (public.is_research_owner())
  WITH CHECK (public.is_research_owner());

-- Survey responses: never readable or writable by anon; only readable by researchers.
-- Inserts and participant withdrawals happen exclusively via validated server functions (service_role).
REVOKE ALL ON public.survey_responses FROM anon;
GRANT SELECT, DELETE ON public.survey_responses TO authenticated;
GRANT ALL ON public.survey_responses TO service_role;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can read survey responses"
  ON public.survey_responses FOR SELECT TO authenticated
  USING (public.is_researcher());

CREATE POLICY "Owners can delete survey responses"
  ON public.survey_responses FOR DELETE TO authenticated
  USING (public.is_research_owner());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.finding_memos TO authenticated;
GRANT ALL ON public.finding_memos TO service_role;
ALTER TABLE public.finding_memos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can manage finding memos"
  ON public.finding_memos FOR ALL TO authenticated
  USING (public.is_researcher())
  WITH CHECK (public.is_researcher());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.theme_codes TO authenticated;
GRANT ALL ON public.theme_codes TO service_role;
ALTER TABLE public.theme_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can manage theme codes"
  ON public.theme_codes FOR ALL TO authenticated
  USING (public.is_researcher())
  WITH CHECK (public.is_researcher());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.response_theme_tags TO authenticated;
GRANT ALL ON public.response_theme_tags TO service_role;
ALTER TABLE public.response_theme_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can manage response theme tags"
  ON public.response_theme_tags FOR ALL TO authenticated
  USING (public.is_researcher())
  WITH CHECK (public.is_researcher());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.researcher_visits TO authenticated;
GRANT ALL ON public.researcher_visits TO service_role;
ALTER TABLE public.researcher_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Researchers can manage their own visit timestamps"
  ON public.researcher_visits FOR ALL TO authenticated
  USING (public.is_researcher() AND email = public.current_user_email())
  WITH CHECK (public.is_researcher() AND email = public.current_user_email());

GRANT SELECT, INSERT, DELETE ON public.research_export_log TO authenticated;
GRANT ALL ON public.research_export_log TO service_role;
ALTER TABLE public.research_export_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can read export audit log"
  ON public.research_export_log FOR SELECT TO authenticated
  USING (public.is_research_owner());

CREATE POLICY "Researchers can record export audit log"
  ON public.research_export_log FOR INSERT TO authenticated
  WITH CHECK (public.is_researcher() AND exported_by_email = public.current_user_email());

-- Triggers for updated_at
CREATE TRIGGER research_studies_set_updated_at
  BEFORE UPDATE ON public.research_studies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Scheduled 36-month retention deletion
CREATE OR REPLACE FUNCTION public.purge_expired_research_studies()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer := 0;
BEGIN
  WITH expired AS (
    SELECT id
    FROM public.research_studies
    WHERE status = 'closed'
      AND scheduled_deletion_at IS NOT NULL
      AND scheduled_deletion_at <= now()
  ),
  del_responses AS (
    DELETE FROM public.survey_responses
    WHERE study_id IN (SELECT id FROM expired)
    RETURNING id
  )
  SELECT count(*)::integer INTO deleted_count FROM del_responses;

  DELETE FROM public.finding_memos
  WHERE study_id IN (
    SELECT id FROM public.research_studies
    WHERE status = 'closed'
      AND scheduled_deletion_at IS NOT NULL
      AND scheduled_deletion_at <= now()
  );

  DELETE FROM public.theme_codes
  WHERE study_id IN (
    SELECT id FROM public.research_studies
    WHERE status = 'closed'
      AND scheduled_deletion_at IS NOT NULL
      AND scheduled_deletion_at <= now()
  );

  DELETE FROM public.research_export_log
  WHERE study_id IN (
    SELECT id FROM public.research_studies
    WHERE status = 'closed'
      AND scheduled_deletion_at IS NOT NULL
      AND scheduled_deletion_at <= now()
  );

  RETURN deleted_count;
END;
$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule(
      'reeda-purge-expired-research-studies',
      '15 3 * * *',
      'SELECT public.purge_expired_research_studies();'
    );
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    NULL;
END;
$$;
