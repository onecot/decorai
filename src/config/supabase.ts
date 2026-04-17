import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
}

if (!/^https?:\/\//.test(supabaseUrl)) {
  throw new Error('Invalid VITE_SUPABASE_URL. Expected a full URL like https://<project-ref>.supabase.co')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
