-- Fix infinite recursion (PostgreSQL 42P17) when reading profiles.
-- The old "Admins can read all profiles" policy queried profiles inside RLS.
-- The app only needs users to read their own row (role for middleware + menu).

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;

DROP FUNCTION IF EXISTS public.is_admin();