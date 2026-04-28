'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import slugify from 'slugify'
import Button from '@/components/ui/Button'
import Toggle from '@/components/ui/Toggle'
import { useToast } from '@/components/ui/Toast'
import { Upload } from 'lucide-react'

interface ProductFormData {
  name: string; slug: string; category: string; price: string; salePrice: string
  shortDesc: string; fullDesc: string; mainImage: string
  isActive: boolean; isFeatured: boolean; isBestSeller: boolean
  metaTitle: string; metaDesc: string
}

const empty: ProductFormData = {
  name: '', slug: '', category: 'Tecnologia', price: '', salePrice: '',
  shortDesc: '', fullDesc: '', mainImage: '',
  isActive: true, isFeatured: false, isBestSeller: false,
  metaTitle: '', metaDesc: '',
}

export default function ProductForm({ productId }: { productId?: number }) {
  const [form, setForm] = useState<ProductFormData>(empty)
  const [slugLocked, setSlugLocked] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!productId) return
    fetch(`/api/products/${productId}`).then(r => r.json()).then(p => {
      setForm({ ...p, price: String(p.price), salePrice: p.salePrice ? String(p.salePrice) : '', metaTitle: p.metaTitle || '', metaDesc: p.metaDesc || '' })
      setPreviewUrl(p.mainImage)
    })
  }, [productId])

  const handleNameChange = (val: string) => {
    setForm(f => ({
      ...f, name: val,
      slug: slugLocked ? slugify(val, { lower: true, strict: true }) : f.slug,
    }))
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPreviewUrl(URL.createObjectURL(file))
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) setForm(f => ({ ...f, mainImage: data.url }))
    else toast('Erro no upload', 'error')
    setUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.category || !form.price || !form.shortDesc) {
      toast('Preencha todos os campos obrigatórios', 'error'); return
    }
    setSaving(true)
    const body = {
      name: form.name, slug: form.slug, category: form.category,
      shortDesc: form.shortDesc, fullDesc: form.fullDesc, mainImage: form.mainImage,
      isActive: form.isActive, isFeatured: form.isFeatured, isBestSeller: form.isBestSeller,
      price: parseFloat(form.price),
      salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
      metaTitle: form.metaTitle || null,
      metaDesc: form.metaDesc || null,
    }
    const res = await fetch(productId ? `/api/products/${productId}` : '/api/products', {
      method: productId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      toast('Produto salvo com sucesso!', 'success')
      router.push('/admin/products')
    } else {
      toast('Erro ao salvar produto', 'error')
    }
    setSaving(false)
  }

  const set = (key: keyof ProductFormData, val: string | boolean) => setForm(f => ({ ...f, [key]: val }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto *</label>
            <input value={form.name} onChange={e => handleNameChange(e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
            <div className="flex gap-2">
              <input value={form.slug} readOnly={slugLocked} onChange={e => set('slug', e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
              <button type="button" onClick={() => setSlugLocked(!slugLocked)}
                className="px-3 py-2 text-xs border border-gray-200 rounded-lg hover:bg-gray-50">
                {slugLocked ? 'Editar' : 'Bloquear'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição Curta * <span className="text-gray-400">({form.shortDesc.length}/200)</span>
            </label>
            <textarea rows={2} value={form.shortDesc} maxLength={200}
              onChange={e => set('shortDesc', e.target.value)} required
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição Completa</label>
            <textarea rows={5} value={form.fullDesc} onChange={e => set('fullDesc', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title</label>
            <input value={form.metaTitle} onChange={e => set('metaTitle', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
            <textarea rows={2} value={form.metaDesc} onChange={e => set('metaDesc', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] resize-none" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
            <Toggle checked={form.isActive} onChange={v => set('isActive', v)} label="Status Ativo" />
            <Toggle checked={form.isFeatured} onChange={v => set('isFeatured', v)} label="Destaque na Home" />
            <Toggle checked={form.isBestSeller} onChange={v => set('isBestSeller', v)} label="Mais Vendido" />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]">
                {['Tecnologia', 'Gear', 'Áudio', 'Acessórios'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço (Kz) *</label>
              <input type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)} required
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço Promocional (Kz)</label>
              <input type="number" min="0" value={form.salePrice} onChange={e => set('salePrice', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35]" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-3">Imagem Principal</label>
        {previewUrl && (
          <div className="mb-4 relative w-32 h-32">
            <img src={previewUrl} alt="preview" className="w-full h-full object-cover rounded-lg" />
          </div>
        )}
        <label className="flex flex-col items-center gap-2 w-48 px-4 py-6 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#FF6B35] transition-colors">
          {uploading ? (
            <div className="w-5 h-5 border-2 border-[#FF6B35] border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Upload className="w-6 h-6 text-gray-400" />
              <span className="text-xs text-gray-500">Selecionar imagem</span>
            </>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFile} />
        </label>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => router.back()}
          className="px-5 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
          Cancelar
        </button>
        <Button type="submit" loading={saving}>Salvar Produto</Button>
      </div>
    </form>
  )
}
