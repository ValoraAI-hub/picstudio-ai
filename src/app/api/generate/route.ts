import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { fal } from '@fal-ai/client'
import { createServiceClient } from '@/lib/supabase'
import { IMAGE_PROMPTS } from '@/lib/imagePrompts'
import { v4 as uuidv4 } from 'uuid'
import { cookies } from 'next/headers'

// fal client credentials are set via FAL_KEY env var automatically

const anthropic = new Anthropic()

async function classifyImage(base64: string, mimeType: string): Promise<'handcraft' | 'fashion_flatlay'> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 10,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp', data: base64 } },
          { type: 'text', text: 'Classify this image. Reply with exactly one word: "handcraft" (hobby/homemade/knitted/crafted items) or "fashion_flatlay" (clothing/accessories). No other text.' },
        ],
      }],
    })
    const raw = (response.content[0] as { type: string; text: string }).text.trim().toLowerCase()
    return raw === 'fashion_flatlay' ? 'fashion_flatlay' : 'handcraft'
  } catch {
    return 'handcraft'
  }
}

async function generateVariant(imageUrl: string, prompt: string): Promise<string> {
  const result = await fal.subscribe('fal-ai/flux/kontext/pro', {
    input: {
      image_url: imageUrl,
      prompt,
      num_inference_steps: 28,
      guidance_scale: 3.5,
    },
  }) as unknown as { images: Array<{ url: string }> }
  return result.images[0].url
}

async function generateListing(
  base64: string,
  mimeType: string,
  category: string,
  note: string | null,
): Promise<{ tittel: string; beskrivelse: string }> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    system: 'Du skriver salgsannonser for det norske bruktmarkedet (Finn/Tise). Kort, ærlig, konkret. Ingen buzzwords. Ingen overdrivelser. Svar alltid med gyldig JSON.',
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp', data: base64 } },
        {
          type: 'text',
          text: `Kategori: ${category}\nTilleggsinformasjon: ${note || 'ingen'}\n\nSkriv en annonse. Svar kun med JSON:\n{"tittel": "... (maks 60 tegn, konkret)", "beskrivelse": "... (3-5 korte setninger, ærlig, selger uten å hype)"}`,
        },
      ],
    }],
  })
  const text = (response.content[0] as { type: string; text: string }).text.trim()
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('Invalid listing JSON')
  return JSON.parse(match[0])
}

async function uploadToSupabase(
  supabase: ReturnType<typeof createServiceClient>,
  buffer: Buffer,
  filename: string,
  contentType: string,
): Promise<string> {
  const { error } = await supabase.storage
    .from('originals')
    .upload(filename, buffer, { contentType, upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('originals').getPublicUrl(filename)
  return data.publicUrl
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies()

  // Rate-limit: one free job per session
  let sessionId = cookieStore.get('ps_session')?.value
  if (!sessionId) {
    sessionId = uuidv4()
  }

  const supabase = createServiceClient()

  // Check if session already has a free job
  const { data: existingJobs } = await supabase
    .from('jobs')
    .select('id, entitlement_id')
    .eq('session_id', sessionId)
    .limit(1)

  if (existingJobs && existingJobs.length > 0 && !existingJobs[0].entitlement_id) {
    return NextResponse.json(
      { error: 'Du har allerede brukt din gratis generering. Kjøp tilgang for å lage mer.' },
      { status: 429 },
    )
  }

  const formData = await req.formData()
  const imageFile = formData.get('image') as File | null
  const note = (formData.get('note') as string | null) || null

  if (!imageFile) {
    return NextResponse.json({ error: 'Mangler bilde' }, { status: 400 })
  }

  if (imageFile.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: 'Bildet er for stort (maks 20 MB)' }, { status: 400 })
  }

  const bytes = await imageFile.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const base64 = buffer.toString('base64')
  const mimeType = imageFile.type || 'image/jpeg'

  // 1. Upload original to Supabase Storage
  const originalFilename = `${sessionId}/${uuidv4()}-original.${mimeType.split('/')[1] || 'jpg'}`
  let originalUrl: string
  try {
    originalUrl = await uploadToSupabase(supabase, buffer, originalFilename, mimeType)
  } catch {
    // If storage bucket not set up, use a data URL fallback for dev
    originalUrl = `data:${mimeType};base64,${base64.substring(0, 100)}...`
  }

  // 2. Classify (fast, using Haiku vision)
  const category = await classifyImage(base64, mimeType)

  const imagePrompt = IMAGE_PROMPTS[category]

  // 3. Run image variants + listing text in parallel
  const variantPromises = [
    generateVariant(originalUrl, imagePrompt),
    generateVariant(originalUrl, imagePrompt),
    generateVariant(originalUrl, imagePrompt),
  ]
  const listingPromise = generateListing(base64, mimeType, category, note)

  let variantUrls: string[]
  let listing: { tittel: string; beskrivelse: string }

  try {
    ;[variantUrls, listing] = await Promise.all([
      Promise.all(variantPromises),
      listingPromise,
    ])
  } catch (err: unknown) {
    console.error('Generation error:', err)
    return NextResponse.json({ error: 'Generering feilet. Prøv igjen.' }, { status: 500 })
  }

  // 4. Save job to DB
  const jobId = uuidv4()
  const { error: dbError } = await supabase.from('jobs').insert({
    id: jobId,
    session_id: sessionId,
    detected_category: category,
    optional_note: note,
    original_url: originalUrl,
    variant_urls: variantUrls,
    listing_json: listing,
  })

  if (dbError) {
    console.error('DB error:', dbError)
    return NextResponse.json({ error: 'Lagring feilet' }, { status: 500 })
  }

  const response = NextResponse.json({ jobId, category })
  response.cookies.set('ps_session', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })
  return response
}
