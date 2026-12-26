-- Parent linking needs the student's consent.
--
-- Before: any signed-in user could give themselves the "parent" role and call
-- link_parent_to_student('<any student email>'), which immediately let them read that
-- student's essays, documents, checklists, saved schools, matcher results, interview
-- sessions and SSAT practice through the "Parents can view linked student ..." policies.
--
-- After: the student creates a one-time code (valid 7 days) from their dashboard and
-- gives it to their parent. The parent links with the code. Knowing an email is no
-- longer enough.

CREATE TABLE IF NOT EXISTS public.parent_link_codes (
  student_id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.parent_link_codes ENABLE ROW LEVEL SECURITY;

-- Students can see their own current code. Nobody writes the table directly;
-- the two functions below do, as SECURITY DEFINER.
DROP POLICY IF EXISTS "Students can view own parent link code" ON public.parent_link_codes;
CREATE POLICY "Students can view own parent link code"
ON public.parent_link_codes
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

-- Student: create (or replace) their code. 8 characters from an alphabet without
-- look-alike letters (31^8, about 850 billion combinations).
CREATE OR REPLACE FUNCTION public.create_parent_link_code()
RETURNS TABLE (code text, expires_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  _code text;
  _expires timestamptz := now() + interval '7 days';
  _bytes bytea;
  _pick constant int[] := ARRAY[0, 1, 2, 3, 4, 5, 10, 11];  -- fully random bytes of a v4 uuid
  i int;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  LOOP
    -- gen_random_uuid() is built in (no pgcrypto needed) and uses a secure random source.
    _bytes := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    _code := '';
    FOREACH i IN ARRAY _pick LOOP
      _code := _code || substr(_alphabet, (get_byte(_bytes, i) % length(_alphabet)) + 1, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.parent_link_codes p WHERE p.code = _code);
  END LOOP;

  INSERT INTO public.parent_link_codes (student_id, code, expires_at)
  VALUES (auth.uid(), _code, _expires)
  ON CONFLICT (student_id) DO UPDATE
    SET code = EXCLUDED.code, expires_at = EXCLUDED.expires_at, created_at = now();

  RETURN QUERY SELECT _code, _expires;
END;
$$;

-- Parent: link with a code. The code is used up on success.
CREATE OR REPLACE FUNCTION public.link_parent_with_code(_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _student_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT private.has_role(auth.uid(), 'parent'::app_role) THEN
    RAISE EXCEPTION 'Only parent accounts can link to a student';
  END IF;

  SELECT p.student_id INTO _student_id
  FROM public.parent_link_codes p
  WHERE p.code = upper(btrim(_code))
    AND p.expires_at > now()
  LIMIT 1;

  IF _student_id IS NULL THEN
    RAISE EXCEPTION 'That code is wrong or has expired. Ask your child for a new one.';
  END IF;

  IF _student_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot link to your own account';
  END IF;

  UPDATE public.user_roles
  SET linked_student_id = _student_id
  WHERE user_id = auth.uid()
    AND role = 'parent'::app_role;

  DELETE FROM public.parent_link_codes WHERE student_id = _student_id;

  RETURN _student_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_parent_link_code() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_parent_link_code() TO authenticated;
REVOKE ALL ON FUNCTION public.link_parent_with_code(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.link_parent_with_code(text) TO authenticated;

-- The email-only linker is the hole; remove it.
DROP FUNCTION IF EXISTS public.link_parent_to_student(text);
