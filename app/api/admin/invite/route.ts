import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

// GET /api/admin/invite?token=xxx — verify token
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'Token inválido' }, { status: 400 })

  const { data, error } = await supabase
    .from('User')
    .select('id, name, email, inviteExpiry')
    .eq('inviteToken', token)
    .single()

  if (error || !data) return NextResponse.json({ error: 'Convite não encontrado ou já utilizado' }, { status: 404 })

  const expired = new Date(data.inviteExpiry) < new Date()
  if (expired) return NextResponse.json({ error: 'Este convite expirou. Solicite um novo.' }, { status: 410 })

  return NextResponse.json({ id: data.id, name: data.name, email: data.email })
}

// POST /api/admin/invite — accept invite + set password
export async function POST(req: NextRequest) {
  const { token, password } = await req.json()

  if (!token || !password || password.length < 6)
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  // Verify token & expiry
  const { data, error } = await supabase
    .from('User')
    .select('id, inviteExpiry')
    .eq('inviteToken', token)
    .single()

  if (error || !data) return NextResponse.json({ error: 'Convite inválido' }, { status: 404 })
  if (new Date(data.inviteExpiry) < new Date()) return NextResponse.json({ error: 'Convite expirado' }, { status: 410 })

  // Set password, clear invite
  const hashed = await bcrypt.hash(password, 10)
  const { error: updateErr } = await supabase
    .from('User')
    .update({
      password: hashed,
      inviteToken: null,
      inviteExpiry: null,
      mustChangePassword: false,
    })
    .eq('id', data.id)

  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
