import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function createServiceClient() {
  return createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

export type Job = {
  id: string
  created_at: string
  session_id: string
  detected_category: 'handcraft' | 'fashion_flatlay'
  optional_note: string | null
  original_url: string
  variant_urls: string[]
  listing_json: { tittel: string; beskrivelse: string } | null
  entitlement_id: string | null
}

export type Entitlement = {
  id: string
  email: string
  type: 'week' | 'month'
  expires_at: string
  stripe_session_id: string
  created_at: string
}
