import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

// GET /api/admin/users — list all admin users
export async function GET() {
  const { data, error } = await supabase
    .from('User')
    .select('id, name, email, createdAt, inviteToken, inviteExpiry, mustChangePassword')
    .order('createdAt', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ users: data || [] })
}

// POST /api/admin/users — create invite
export async function POST(req: NextRequest) {
  const { name, email } = await req.json()

  if (!name || !email) return NextResponse.json({ error: 'name e email obrigatórios' }, { status: 400 })

  // Check if email already exists
  const { data: existing } = await supabase.from('User').select('id').eq('email', email).single()
  if (existing) return NextResponse.json({ error: 'Este email já está registado' }, { status: 409 })

  // Generate secure invite token (48h validity)
  const inviteToken  = crypto.randomBytes(32).toString('hex')
  const inviteExpiry = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()

  // Placeholder password (will be set by user via invite)
  const placeholderPwd = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10)

  const { data, error } = await supabase
    .from('User')
    .insert([{
      name,
      email,
      password: placeholderPwd,
      inviteToken,
      inviteExpiry,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    }])
    .select('id, name, email, inviteToken')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ user: data, inviteToken }, { status: 201 })
}
