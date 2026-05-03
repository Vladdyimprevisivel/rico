import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/blog/[id] — by id OR slug
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const isNumeric = /^\d+$/.test(params.id)

  const { data, error } = isNumeric
    ? await supabase.from('BlogPost').select('*').eq('id', params.id).single()
    : await supabase.from('BlogPost').select('*').eq('slug', params.id).single()

  if (error || !data) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })
  return NextResponse.json(data)
}

// PATCH /api/blog/[id] — update
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const now  = new Date().toISOString()

  // If publishing for first time, set publishedAt
  const extra: Record<string, string | null> = { updatedAt: now }
  if (body.status === 'published') {
    // only set publishedAt if not already set — we'll check current record
    const { data: current } = await supabase.from('BlogPost').select('publishedAt').eq('id', params.id).single()
    if (!current?.publishedAt) extra.publishedAt = now
  }

  const { data, error } = await supabase
    .from('BlogPost')
    .update({ ...body, ...extra })
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE /api/blog/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase.from('BlogPost').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
