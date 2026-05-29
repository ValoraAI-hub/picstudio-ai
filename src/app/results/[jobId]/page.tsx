import { createServiceClient } from '@/lib/supabase'
import ResultsClient from './ResultsClient'
import { notFound } from 'next/navigation'

export default async function ResultsPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params
  const supabase = createServiceClient()
  const { data: job } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .single()

  if (!job) notFound()

  return <ResultsClient job={job} />
}
