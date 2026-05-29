import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase'
import Stripe from 'stripe'

export const config = { api: { bodyParser: false } }

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: unknown) {
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  const supabase = createServiceClient()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const { job_id, plan, email } = session.metadata || {}

    if (!job_id || !plan || !email) {
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
    }

    const expiresAt = plan === 'week'
      ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      : new Date(Date.now() + 31 * 24 * 60 * 60 * 1000).toISOString()

    // Create entitlement
    const { data: entitlement, error: entErr } = await supabase
      .from('entitlements')
      .insert({
        email,
        type: plan,
        expires_at: expiresAt,
        stripe_session_id: session.id,
      })
      .select()
      .single()

    if (entErr) {
      console.error('Entitlement insert error:', entErr)
      return NextResponse.json({ error: 'DB error' }, { status: 500 })
    }

    // Link entitlement to job
    await supabase
      .from('jobs')
      .update({ entitlement_id: entitlement.id })
      .eq('id', job_id)
  }

  return NextResponse.json({ received: true })
}
