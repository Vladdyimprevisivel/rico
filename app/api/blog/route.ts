import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/blog — list posts
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page     = parseInt(searchParams.get('page') || '1')
  const limit    = parseInt(searchParams.get('limit') || '9')
  const status   = searchParams.get('status') || 'published'
  const category = searchParams.get('category')
  const from     = (page - 1) * limit
  const to       = from + limit - 1

  let query = supabase
    .from('BlogPost')
    .select('*', { count: 'exact' })
    .order('createdAt', { ascending: false })
    .range(from, to)

  if (status !== 'all') query = query.eq('status', status)
  if (category && category !== 'all') query = query.eq('category', category)

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({
    posts: data || [],
    total: count || 0,
    page,
    totalPages: Math.ceil((count || 0) / limit),
  })
}

// POST /api/blog — create post
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { title, slug, excerpt, content, coverImage, category, status, authorName } = body

  if (!title || !slug) return NextResponse.json({ error: 'title e slug são obrigatórios' }, { status: 400 })

  const now = new Date().toISOString()
  const publishedAt = status === 'published' ? now : null

  const { data, error } = await supabase
    .from('BlogPost')
    .insert([{ title, slug, excerpt, content, coverImage, category, status, authorName, publishedAt, createdAt: now, updatedAt: now }])
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
