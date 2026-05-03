import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getCustomerFromCookie } from '@/lib/customerAuth'

export async function GET() {
  const payload = await getCustomerFromCookie()
  if (!payload) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { data: orders } = await supabase
    .from('Lead')
    .select('*')
    .eq('email', payload.email)
    .order('createdAt', { ascending: false })

  return NextResponse.json({ orders: orders || [] })
}
