import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const featured = searchParams.get('featured')
  const bestSeller = searchParams.get('bestSeller')
  const active = searchParams.get('active')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')
  const skip = (page - 1) * limit

  let query = supabase
    .from('Product')
    .select('*', { count: 'exact' })
    .order('createdAt', { ascending: false })
    .range(skip, skip + limit - 1)

  if (category) query = query.eq('category', category)
  if (featured === 'true') query = query.eq('isFeatured', true)
  if (bestSeller === 'true') query = query.eq('isBestSeller', true)
  if (active !== 'all') query = query.eq('isActive', active === 'false' ? false : true)

  const { data: products, count, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const total = count || 0
  return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const now = new Date().toISOString()
  const { data: product, error } = await supabase
    .from('Product')
    .insert({ ...data, createdAt: now, updatedAt: now })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(product, { status: 201 })
}
