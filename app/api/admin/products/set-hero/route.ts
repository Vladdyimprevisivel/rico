import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

// GET — devolve o produto actualmente em destaque na Hero (se houver)
export async function GET() {
  const { data } = await supabase
    .from('Product')
    .select('id, name, mainImage, price, salePrice')
    .eq('isHero', true)
    .eq('isActive', true)
    .limit(1)

  return NextResponse.json({ hero: data?.[0] ?? null })
}

// POST — define o produto hero (limpa todos os anteriores)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { productId } = await req.json()
  if (!productId) return NextResponse.json({ error: 'productId obrigatório' }, { status: 400 })

  // Limpar hero anterior
  await supabase.from('Product').update({ isHero: false }).eq('isHero', true)

  // Definir novo hero
  const { error } = await supabase
    .from('Product')
    .update({ isHero: true })
    .eq('id', productId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

// DELETE — remove o destaque hero (sem hero manual → cai no automático)
export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await supabase.from('Product').update({ isHero: false }).eq('isHero', true)
  return NextResponse.json({ success: true })
}
