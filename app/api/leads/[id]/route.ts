import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: lead, error } = await supabase
    .from('Lead')
    .select('*')
    .eq('id', parseInt(params.id))
    .single()

  if (error || !lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let product = null
  if (lead.productId) {
    const { data } = await supabase.from('Product').select('*').eq('id', lead.productId).single()
    product = data
  }

  return NextResponse.json({ ...lead, product })
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { status, notes } = await req.json()
  const update: Record<string, unknown> = { updatedAt: new Date().toISOString() }
  if (status) update.status = status
  if (notes !== undefined) update.notes = notes

  const { data: lead, error } = await supabase
    .from('Lead')
    .update(update)
    .eq('id', parseInt(params.id))
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(lead)
}
