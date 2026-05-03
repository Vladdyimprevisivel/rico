import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const type     = searchParams.get('type')
  const status   = searchParams.get('status')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo   = searchParams.get('dateTo')
  const page     = Math.max(1, parseInt(searchParams.get('page')  || '1'))
  const limit    = Math.min(100, parseInt(searchParams.get('limit') || '20'))
  const skip     = (page - 1) * limit

  let query = supabase
    .from('Lead')
    .select('*', { count: 'exact' })
    .order('createdAt', { ascending: false })
    .range(skip, skip + limit - 1)

  if (type     && type   !== 'all') query = query.eq('type', type)
  if (status   && status !== 'all') query = query.eq('status', status)
  if (dateFrom) query = query.gte('createdAt', dateFrom)
  if (dateTo)   query = query.lte('createdAt', dateTo + 'T23:59:59.999Z')

  const { data: leads, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // ── Batch-fetch products (fixes N+1) ────────────────────────
  const productIds = [...new Set(
    (leads || []).map(l => l.productId).filter(Boolean)
  )]

  const productMap: Record<number, { name: string; slug: string }> = {}
  if (productIds.length > 0) {
    const { data: products } = await supabase
      .from('Product')
      .select('id, name, slug')
      .in('id', productIds)
    ;(products || []).forEach(p => { productMap[p.id] = p })
  }

  const leadsWithProduct = (leads || []).map(lead => ({
    ...lead,
    product: lead.productId ? (productMap[lead.productId] ?? null) : null,
  }))

  const total = count || 0
  return NextResponse.json({
    leads: leadsWithProduct,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: NextRequest) {
  const data = await req.json()

  if (!data.name || !data.email || !data.message || !data.type)
    return NextResponse.json(
      { error: 'Campos obrigatórios: name, email, message, type' },
      { status: 400 }
    )

  const now = new Date().toISOString()
  const { data: lead, error } = await supabase
    .from('Lead')
    .insert({ ...data, status: data.status || 'new', createdAt: now, updatedAt: now })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(lead, { status: 201 })
}
