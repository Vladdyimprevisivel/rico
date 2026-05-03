import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'
import { signCustomerToken, CUSTOMER_COOKIE } from '@/lib/customerAuth'

export async function POST(req: NextRequest) {
  const { name, email, password, phone } = await req.json()

  if (!name || !email || !password)
    return NextResponse.json({ error: 'Nome, email e senha são obrigatórios' }, { status: 400 })

  if (password.length < 6)
    return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres' }, { status: 400 })

  // Check existing
  const { data: existing } = await supabase
    .from('Customer').select('id').eq('email', email).single()

  if (existing)
    return NextResponse.json({ error: 'Este email já está registado' }, { status: 409 })

  const hashed = await bcrypt.hash(password, 10)
  const now = new Date().toISOString()

  const { data: customer, error } = await supabase
    .from('Customer')
    .insert({ name, email, password: hashed, phone: phone || null, createdAt: now, updatedAt: now })
    .select('id, name, email, phone, address, createdAt')
    .single()

  if (error)
    return NextResponse.json({ error: 'Erro ao criar conta' }, { status: 500 })

  const token = await signCustomerToken({ id: customer.id, email: customer.email, name: customer.name })

  const res = NextResponse.json({ customer })
  res.cookies.set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  })
  return res
}
