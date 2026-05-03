import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'
import { signCustomerToken, CUSTOMER_COOKIE } from '@/lib/customerAuth'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()

  if (!email || !password)
    return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 })

  const { data: customer } = await supabase
    .from('Customer')
    .select('*')
    .eq('email', email)
    .single()

  if (!customer)
    return NextResponse.json({ error: 'Email ou senha inválidos' }, { status: 401 })

  const valid = await bcrypt.compare(password, customer.password)
  if (!valid)
    return NextResponse.json({ error: 'Email ou senha inválidos' }, { status: 401 })

  const token = await signCustomerToken({ id: customer.id, email: customer.email, name: customer.name })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _pw, ...safeCustomer } = customer
  const res = NextResponse.json({ customer: safeCustomer })
  res.cookies.set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })
  return res
}
