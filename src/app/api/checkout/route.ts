import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  try {
    const { email, plan, jobId } = await req.json()

    if (!email || !plan || !jobId) {
      return NextResponse.json({ error: 'Mangler påkrevde felt' }, { status: 400 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL!

    const priceId = plan === 'week'
      ? process.env.STRIPE_WEEK_PRICE_ID!
      : process.env.STRIPE_MONTH_PRICE_ID!

    const mode = plan === 'week' ? 'payment' : 'subscription'

    const session = await stripe.checkout.sessions.create({
      mode,
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/unlocked?session_id={CHECKOUT_SESSION_ID}&job_id=${jobId}`,
      cancel_url: `${appUrl}/results/${jobId}`,
      metadata: { job_id: jobId, plan, email },
      payment_method_types: ['card'],
      ...(mode === 'subscription' && {
        subscription_data: {
          metadata: { job_id: jobId, plan, email },
        },
      }),
    })

    return NextResponse.json({ url: session.url })
  } catch (err: unknown) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Betaling feilet' }, { status: 500 })
  }
}
