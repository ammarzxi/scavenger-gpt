import { createClient } from '@supabase/supabase-js'

// If you already have a client file, keep yours and just add ensureUser.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)

// Guests get a real Supabase user id with no signup.
export async function ensureUser() {
  const { data } = await supabase.auth.getSession()
  if (data.session) return data.session.user

  const { data: res, error } = await supabase.auth.signInAnonymously()
  if (error) throw error
  return res.user
}