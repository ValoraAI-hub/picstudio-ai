import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const imageFile = formData.get('image') as File
    if (!imageFile) return NextResponse.json({ error: 'No image' }, { status: 400 })

    const bytes = await imageFile.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const mimeType = imageFile.type as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 10,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mimeType, data: base64 },
            },
            {
              type: 'text',
              text: 'Classify this image. Reply with exactly one word: "handcraft" (hobby/homemade/knitted/crafted items) or "fashion_flatlay" (clothing/accessories). No other text.',
            },
          ],
        },
      ],
    })

    const raw = (response.content[0] as { type: string; text: string }).text.trim().toLowerCase()
    const category = raw === 'fashion_flatlay' ? 'fashion_flatlay' : 'handcraft'
    return NextResponse.json({ category })
  } catch {
    return NextResponse.json({ category: 'handcraft' })
  }
}
