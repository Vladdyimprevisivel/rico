import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const BUCKET = 'rico-images'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File

  if (!file) return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })

  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
  if (!validTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Tipo inválido. Use JPEG, PNG, WebP ou GIF.' }, { status: 400 })
  }

  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: 'Arquivo muito grande. Máximo 8MB.' }, { status: 400 })
  }

  // Gera nome único para o ficheiro
  const ext      = file.name.split('.').pop()?.toLowerCase() || 'webp'
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const path     = `products/${safeName}`

  const buffer = Buffer.from(await file.arrayBuffer())

  // Garante que o bucket existe (cria se não existir)
  const { data: buckets } = await supabase.storage.listBuckets()
  const bucketExists = buckets?.some(b => b.name === BUCKET)
  if (!bucketExists) {
    await supabase.storage.createBucket(BUCKET, { public: true })
  }

  // Faz upload para o Supabase Storage
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Devolve URL pública permanente
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path)

  return NextResponse.json({ url: publicUrl })
}
