import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export const STRIPE_PRICES = {
  week: process.env.STRIPE_WEEK_PRICE_ID!,
  month: process.env.STRIPE_MONTH_PRICE_ID!,
}
