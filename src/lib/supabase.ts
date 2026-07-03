import { createClient } from '@supabase/supabase-js'

function normalizeSupabaseUrl(url: string | undefined) {
  if (!url) return ''
  const trimmed = url.trim()
  try {
    // Use origin only — avoids errors when URL includes /rest/v1 or a trailing slash
    return new URL(trimmed).origin
  } catch {
    return trimmed.replace(/\/+$/, '')
  }
}

const supabaseUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL)
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  )
} else if (!supabaseAnonKey.startsWith('eyJ') && !supabaseAnonKey.startsWith('sb_')) {
  console.warn(
    'VITE_SUPABASE_ANON_KEY format looks invalid. Copy the anon/public key from Supabase → Project Settings → API.',
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
