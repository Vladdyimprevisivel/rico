import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getCustomerFromCookie } from '@/lib/customerAuth'

export async function GET() {
  const payload = await getCustomerFromCookie()
  if (!payload) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { data: customer } = await supabase
    .from('Customer')
    .select('id, name, email, phone, address, createdAt')
    .eq('id', payload.id)
    .single()

  if (!customer) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 })
  return NextResponse.json({ customer })
}

export async function PUT(req: Request) {
  const payload = await getCustomerFromCookie()
  if (!payload) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { name, phone, address } = await req.json()
  const { data: customer, error } = await supabase
    .from('Customer')
    .update({ name, phone, address, updatedAt: new Date().toISOString() })
    .eq('id', payload.id)
    .select('id, name, email, phone, address, createdAt')
    .single()

  if (error) return NextResponse.json({ error: 'Erro ao actualizar' }, { status: 500 })
  return NextResponse.json({ customer })
}
