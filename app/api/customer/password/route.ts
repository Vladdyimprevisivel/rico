import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'
import { getCustomerFromCookie } from '@/lib/customerAuth'

export async function PUT(req: NextRequest) {
  const payload = await getCustomerFromCookie()
  if (!payload) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { currentPassword, newPassword } = await req.json()

  if (!currentPassword || !newPassword)
    return NextResponse.json({ error: 'Campos obrigatórios em falta' }, { status: 400 })

  if (newPassword.length < 6)
    return NextResponse.json({ error: 'A nova senha deve ter pelo menos 6 caracteres' }, { status: 400 })

  const { data: customer } = await supabase
    .from('Customer').select('password').eq('id', payload.id).single()

  if (!customer) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 })

  const valid = await bcrypt.compare(currentPassword, customer.password)
  if (!valid) return NextResponse.json({ error: 'Senha actual incorrecta' }, { status: 401 })

  const hashed = await bcrypt.hash(newPassword, 10)
  await supabase.from('Customer')
    .update({ password: hashed, updatedAt: new Date().toISOString() })
    .eq('id', payload.id)

  return NextResponse.json({ ok: true })
}
