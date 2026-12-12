-- Restrict pre-login lookup RPCs to service_role only.
-- LoginPage and RegisterPage now call rate-limited POST /api/auth/lookup
-- using the server-side service_role client, eliminating direct anon/authenticated
-- RPC enumeration surface flagged by Supabase Security Advisor.

REVOKE ALL ON FUNCTION public.find_login_email(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_login_email(text, text) TO service_role;

REVOKE ALL ON FUNCTION public.profile_exists_for_register(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profile_exists_for_register(text, text) TO service_role;
