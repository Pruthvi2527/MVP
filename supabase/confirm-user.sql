-- Manually confirm a user (for demo / testing)
-- Replace the email below, then run in Supabase SQL Editor

UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email = 'pruthvirajd@salttechno.com';
