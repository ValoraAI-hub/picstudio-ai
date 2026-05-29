import { createServiceClient } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import UnlockedClient from './UnlockedClient'

export default async function UnlockedPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; job_id?: string }>
}) {
  const { session_id, job_id } = await searchParams

  if (!session_id || !job_id) redirect('/')

  const supabase = createServiceClient()

  // Verify entitlement exists for this Stripe session
  const { data: entitlement } = await supabase
    .from('entitlements')
    .select('*')
    .eq('stripe_session_id', session_id)
    .single()

  // If webhook hasn't fired yet, poll briefly by redirecting back to results
  // (webhook will link entitlement_id on the job)
  const { data: job } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', job_id)
    .single()

  if (!job) redirect('/')

  // If entitlement exists but not yet linked to job, link it now (race condition fallback)
  if (entitlement && !job.entitlement_id) {
    await supabase
      .from('jobs')
      .update({ entitlement_id: entitlement.id })
      .eq('id', job_id)
    job.entitlement_id = entitlement.id
  }

  return <UnlockedClient job={{ ...job, entitlement_id: entitlement?.id || job.entitlement_id }} />
}
