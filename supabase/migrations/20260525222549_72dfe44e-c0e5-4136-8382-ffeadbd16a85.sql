
-- This application uses custom JWT auth (not Supabase auth).
-- All DB access goes through server functions using the service_role key (bypasses RLS).
-- Add explicit deny-all policies for anon/authenticated to document this and satisfy scanners.

-- contact_submissions
CREATE POLICY "Deny all client access to contact_submissions"
  ON public.contact_submissions
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- emulation_log
CREATE POLICY "Deny all client access to emulation_log"
  ON public.emulation_log
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- sessions
CREATE POLICY "Deny all client access to sessions"
  ON public.sessions
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- tenants
CREATE POLICY "Deny all client access to tenants"
  ON public.tenants
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- users
CREATE POLICY "Deny all client access to users"
  ON public.users
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
