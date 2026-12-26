-- Plain-Postgres test for supabase/migrations/20261225150000_parent_link_codes.sql.
-- Run: scripts/test-sql.sh (needs a local PostgreSQL). Stubs the bits of Supabase it uses.
\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
CREATE TYPE public.app_role AS ENUM ('student', 'parent', 'admin');
CREATE TABLE public.user_roles (user_id uuid, role app_role, linked_student_id uuid);
CREATE SCHEMA private;
CREATE FUNCTION private.has_role(_user_id uuid, _role app_role) RETURNS boolean
  LANGUAGE sql STABLE AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE FUNCTION public.link_parent_to_student(_student_email text) RETURNS uuid LANGUAGE sql AS $$ SELECT NULL::uuid $$;

\ir ../migrations/20261225150000_parent_link_codes.sql

INSERT INTO public.user_roles VALUES
  ('11111111-1111-1111-1111-111111111111', 'student', NULL),
  ('22222222-2222-2222-2222-222222222222', 'parent', NULL),
  ('33333333-3333-3333-3333-333333333333', 'student', NULL);

DO $$
DECLARE c text; c2 text; s uuid; failed boolean;
BEGIN
  -- the email linker is gone
  IF to_regprocedure('public.link_parent_to_student(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: email linker still exists';
  END IF;

  -- student makes a code
  PERFORM set_config('test.uid', '11111111-1111-1111-1111-111111111111', true);
  SELECT code INTO c FROM public.create_parent_link_code();
  IF c !~ '^[A-HJKMNP-Z2-9]{8}$' THEN RAISE EXCEPTION 'FAIL: bad code %', c; END IF;
  SELECT code INTO c2 FROM public.create_parent_link_code();
  IF c2 = c THEN RAISE EXCEPTION 'FAIL: new code should replace old'; END IF;
  IF (SELECT count(*) FROM public.parent_link_codes) <> 1 THEN RAISE EXCEPTION 'FAIL: one code per student'; END IF;

  -- a non-parent can't link
  PERFORM set_config('test.uid', '33333333-3333-3333-3333-333333333333', true);
  failed := false;
  BEGIN PERFORM public.link_parent_with_code(c2); EXCEPTION WHEN others THEN failed := true; END;
  IF NOT failed THEN RAISE EXCEPTION 'FAIL: student linked as parent'; END IF;

  -- parent with a wrong or old code can't link
  PERFORM set_config('test.uid', '22222222-2222-2222-2222-222222222222', true);
  failed := false;
  BEGIN PERFORM public.link_parent_with_code(c); EXCEPTION WHEN others THEN failed := true; END;
  IF NOT failed THEN RAISE EXCEPTION 'FAIL: replaced code still works'; END IF;

  -- parent links with the current code (lower case and spaces are fine)
  s := public.link_parent_with_code('  ' || lower(c2) || ' ');
  IF s <> '11111111-1111-1111-1111-111111111111' THEN RAISE EXCEPTION 'FAIL: linked to %', s; END IF;
  IF (SELECT linked_student_id FROM public.user_roles WHERE role='parent') <> s THEN RAISE EXCEPTION 'FAIL: link not saved'; END IF;

  -- the code is single use
  failed := false;
  BEGIN PERFORM public.link_parent_with_code(c2); EXCEPTION WHEN others THEN failed := true; END;
  IF NOT failed THEN RAISE EXCEPTION 'FAIL: code reused'; END IF;

  -- expired codes don't work
  PERFORM set_config('test.uid', '33333333-3333-3333-3333-333333333333', true);
  SELECT code INTO c FROM public.create_parent_link_code();
  UPDATE public.parent_link_codes SET expires_at = now() - interval '1 minute';
  PERFORM set_config('test.uid', '22222222-2222-2222-2222-222222222222', true);
  failed := false;
  BEGIN PERFORM public.link_parent_with_code(c); EXCEPTION WHEN others THEN failed := true; END;
  IF NOT failed THEN RAISE EXCEPTION 'FAIL: expired code worked'; END IF;

  -- signed-out callers are refused
  PERFORM set_config('test.uid', '', true);
  failed := false;
  BEGIN PERFORM public.create_parent_link_code(); EXCEPTION WHEN others THEN failed := true; END;
  IF NOT failed THEN RAISE EXCEPTION 'FAIL: anonymous code'; END IF;

  RAISE NOTICE 'parent_link_codes: all checks passed';
END $$;
ROLLBACK;
