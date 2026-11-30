import { createClient } from '@supabase/supabase-js'

// Your project URL and PUBLISHABLE key come from the .env file.
// (Older Supabase projects call this key the "anon" key; both work.)
// The publishable key is designed to be public: security comes from the
// Row Level Security rules in supabase/schema.sql. The secret / service_role
// key must NEVER be put in this website.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null
export const isSupabaseConfigured = Boolean(supabase)

export const NOT_CONNECTED_MESSAGE =
  'The store cannot reach its database. Please try again shortly. (Site owner: check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your .env file, then restart the site.)'
