import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

// DELETE /api/admin/users/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase.from('User').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

// PATCH /api/admin/users/[id] — reset password
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { password } = await req.json()
  if (!password || password.length < 6) return NextResponse.json({ error: 'Senha mínima de 6 caracteres' }, { status: 400 })

  const hashed = await bcrypt.hash(password, 10)
  const { error } = await supabase
    .from('User')
    .update({ password: hashed, mustChangePassword: false })
    .eq('id', params.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
