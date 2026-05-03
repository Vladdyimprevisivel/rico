'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import slugify from 'slugify'
import Toggle from '@/components/ui/Toggle'
import { useToast } from '@/components/ui/Toast'
import {
  Upload, Lock, Unlock, Save, ArrowLeft, Image as ImageIcon,
  Plus, Trash2, X, GripVertical, Palette, Star,
} from 'lucide-react'

// ── Types ──────────────────────────────────────────────────────────
interface Variant {
  color: string
  hex: string
  stock: number
}

interface ProductFormData {
  name: string; slug: string; category: string; price: string; salePrice: string
  shortDesc: string; fullDesc: string; mainImage: string; images: string[]
  variants: Variant[]
  isActive: boolean; isFeatured: boolean; isBestSeller: boolean; isHero: boolean
  freeShipping: boolean
  metaTitle: string; metaDesc: string
  metaPixelId: string
}

const empty: ProductFormData = {
  name: '', slug: '', category: 'Moda', price: '', salePrice: '',
  shortDesc: '', fullDesc: '', mainImage: '', images: [], variants: [],
  isActive: true, isFeatured: false, isBestSeller: false, isHero: false,
  freeShipping: false,
  metaTitle: '', metaDesc: '', metaPixelId: '',
}

// ── Constants ──────────────────────────────────────────────────────
const CATEGORIES = ['Moda', 'Casa', 'Beleza', 'Lifestyle', 'Tecnologia', 'Gear', 'Áudio', 'Acessórios']

const PRESET_COLORS: Variant[] = [
  { color: 'Preto',   hex: '#111111', stock: 0 },
  { color: 'Branco',  hex: '#FFFFFF', stock: 0 },
  { color: 'Cinzento', hex: '#9CA3AF', stock: 0 },
  { color: 'Vermelho', hex: '#EF4444', stock: 0 },
  { color: 'Azul',    hex: '#3B82F6', stock: 0 },
  { color: 'Verde',   hex: '#22C55E', stock: 0 },
  { color: 'Dourado', hex: '#C9A96E', stock: 0 },
  { color: 'Rosa',    hex: '#EC4899', stock: 0 },
  { color: 'Laranja', hex: '#FF6B35', stock: 0 },
  { color: 'Bege',    hex: '#F5F0E8', stock: 0 },
]

const inputCls  = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all'
const labelCls  = 'block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5'
const cardCls   = 'bg-white rounded-2xl p-6 border border-gray-100 space-y-4'

// ── Main Component ─────────────────────────────────────────────────
export default function ProductForm({ productId }: { productId?: number }) {
  const [form, setForm]       = useState<ProductFormData>(empty)
  const [slugLocked, setSlugLocked] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [uploadingMain, setUploadingMain]    = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [heroModal, setHeroModal] = useState<{ open: boolean; currentName: string | null; loading: boolean }>({ open: false, currentName: null, loading: false })
  const [settingHero, setSettingHero] = useState(false)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const { toast }  = useToast()
  const router     = useRouter()

  // ── Load existing product ────────────────────────────────────────
  useEffect(() => {
    if (!productId) return
    fetch(`/api/products/${productId}`).then(r => r.json()).then(p => {
      setForm({
        ...p,
        price:     String(p.price),
        salePrice: p.salePrice ? String(p.salePrice) : '',
        metaTitle:    p.metaTitle    || '',
        metaDesc:     p.metaDesc     || '',
        metaPixelId:  p.metaPixelId  || '',
        freeShipping: p.freeShipping ?? false,
        images:    Array.isArray(p.images)   ? p.images   : [],
        variants:  Array.isArray(p.variants) ? p.variants : [],
      })
    })
  }, [productId])

  // ── Helpers ──────────────────────────────────────────────────────
  const set = <K extends keyof ProductFormData>(key: K, val: ProductFormData[K]) =>
    setForm(f => ({ ...f, [key]: val }))

  const handleNameChange = (val: string) => {
    setForm(f => ({
      ...f, name: val,
      slug: slugLocked ? slugify(val, { lower: true, strict: true }) : f.slug,
    }))
  }

  // ── Upload main image ────────────────────────────────────────────
  const uploadImage = async (file: File): Promise<string | null> => {
    const fd = new FormData()
    fd.append('file', file)
    const res  = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json()
    return data.url || null
  }

  const handleMainFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingMain(true)
    const url = await uploadImage(file)
    if (url) set('mainImage', url)
    else toast('Erro no upload', 'error')
    setUploadingMain(false)
    e.target.value = ''
  }

  // ── Upload gallery images ────────────────────────────────────────
  const handleGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    if (form.images.length + files.length > 8) {
      toast('Máximo de 8 imagens na galeria', 'error'); return
    }
    setUploadingGallery(true)
    const urls: string[] = []
    for (const file of files) {
      const url = await uploadImage(file)
      if (url) urls.push(url)
    }
    set('images', [...form.images, ...urls])
    setUploadingGallery(false)
    e.target.value = ''
  }

  const removeGalleryImage = (idx: number) => {
    set('images', form.images.filter((_, i) => i !== idx))
  }

  const moveGalleryImage = (from: number, to: number) => {
    const imgs = [...form.images]
    const [moved] = imgs.splice(from, 1)
    imgs.splice(to, 0, moved)
    set('images', imgs)
  }

  // ── Variants ─────────────────────────────────────────────────────
  const addVariant = (preset?: Variant) => {
    const exists = preset && form.variants.some(v => v.color === preset.color)
    if (exists) { toast(`Cor "${preset!.color}" já adicionada`, 'error'); return }
    const newVariant: Variant = preset ? { ...preset } : { color: '', hex: '#111111', stock: 0 }
    set('variants', [...form.variants, newVariant])
  }

  const updateVariant = (idx: number, field: keyof Variant, val: string | number) => {
    const updated = form.variants.map((v, i) => i === idx ? { ...v, [field]: val } : v)
    set('variants', updated)
  }

  const removeVariant = (idx: number) => {
    set('variants', form.variants.filter((_, i) => i !== idx))
  }

  const totalStock = form.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)

  // ── Hero ──────────────────────────────────────────────────────────
  const handleHeroClick = async () => {
    if (!productId) { toast('Guarda o produto primeiro para o poder destacar na Hero', 'error'); return }
    if (form.isHero) { toast('Este produto já está em destaque na Hero', 'error'); return }
    setHeroModal(m => ({ ...m, loading: true, open: false }))
    const res = await fetch('/api/admin/products/set-hero')
    const { hero } = await res.json()
    setHeroModal({ open: true, currentName: hero ? hero.name : null, loading: false })
  }

  const confirmSetHero = async () => {
    if (!productId) return
    setSettingHero(true)
    setHeroModal({ open: false, currentName: null, loading: false })
    const res = await fetch('/api/admin/products/set-hero', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })
    setSettingHero(false)
    if (res.ok) {
      set('isHero', true)
      toast('Produto destacado na Hero com sucesso! 🌟', 'success')
    } else {
      const err = await res.json()
      toast(err.error || 'Erro ao definir hero', 'error')
    }
  }

  // ── Save ─────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.price || !form.shortDesc) {
      toast('Nome, preço e descrição curta são obrigatórios', 'error'); return
    }
    // Validate variants
    for (const v of form.variants) {
      if (!v.color.trim()) { toast('Todas as cores precisam de nome', 'error'); return }
    }
    // Garantir slug nunca vazio
    const finalSlug = form.slug?.trim() || slugify(form.name, { lower: true, strict: true })
    if (!finalSlug) { toast('Não foi possível gerar um slug. Preenche o campo URL.', 'error'); return }
    if (finalSlug !== form.slug) set('slug', finalSlug)

    // Validar Meta Pixel ID (opcional, mas se preenchido deve ter 15-16 dígitos)
    const pixelId = form.metaPixelId.trim()
    if (pixelId && !/^\d{15,16}$/.test(pixelId)) {
      toast('Meta Pixel ID inválido — deve ter 15 ou 16 dígitos numéricos', 'error'); return
    }

    setSaving(true)
    const body = {
      name: form.name, slug: finalSlug, category: form.category,
      shortDesc: form.shortDesc, fullDesc: form.fullDesc,
      mainImage: form.mainImage, images: form.images,
      variants: form.variants.map(v => ({ ...v, stock: Number(v.stock) || 0 })),
      isActive: form.isActive, isFeatured: form.isFeatured, isBestSeller: form.isBestSeller,
      freeShipping: form.freeShipping,
      price: parseFloat(form.price),
      salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
      metaTitle:    form.metaTitle    || null,
      metaDesc:     form.metaDesc     || null,
      metaPixelId:  pixelId           || null,
    }
    const res = await fetch(productId ? `/api/products/${productId}` : '/api/products', {
      method: productId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    if (res.ok) {
      toast('Produto guardado com sucesso!', 'success')
      router.push('/admin/products')
    } else {
      const err = await res.json()
      toast(err.error || 'Erro ao guardar produto', 'error')
    }
  }

  // ── Render ────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── LEFT column (2/3) ─────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Basic Info */}
          <div className={cardCls}>
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3">
              Informações Básicas
            </h3>
            <div>
              <label className={labelCls}>Nome do Produto *</label>
              <input value={form.name} onChange={e => handleNameChange(e.target.value)} required
                placeholder="Ex: Relógio Premium Gold" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Slug (URL)</label>
              <div className="flex gap-2">
                <input value={form.slug} readOnly={slugLocked}
                  onChange={e => set('slug', e.target.value)}
                  className={`${inputCls} flex-1 ${slugLocked ? 'bg-gray-50 text-gray-400' : ''}`} />
                <button type="button" onClick={() => setSlugLocked(!slugLocked)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 hover:border-[#111111] transition-colors text-gray-400 hover:text-[#111111]">
                  {slugLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>
                Descrição Curta * <span className="normal-case font-normal text-gray-400">({form.shortDesc.length}/200)</span>
              </label>
              <textarea rows={2} value={form.shortDesc} maxLength={200}
                onChange={e => set('shortDesc', e.target.value)} required
                placeholder="Breve descrição que aparece na listagem..."
                className={`${inputCls} resize-none`} />
            </div>
            <div>
              <label className={labelCls}>Descrição Completa</label>
              <textarea rows={6} value={form.fullDesc} onChange={e => set('fullDesc', e.target.value)}
                placeholder="Descrição detalhada, características, materiais, dimensões..."
                className={`${inputCls} resize-y`} />
            </div>
          </div>

          {/* ── GALLERY ───────────────────────────────────────────── */}
          <div className={cardCls}>
            <div className="flex items-center justify-between border-b border-gray-50 pb-3">
              <div>
                <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider">
                  Galeria de Imagens
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {form.images.length}/8 imagens · Clique e arraste para reordenar
                </p>
              </div>
              <button type="button" disabled={form.images.length >= 8 || uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111111] text-white rounded-xl text-xs font-bold hover:bg-[#FF6B35] transition-colors disabled:opacity-40">
                {uploadingGallery
                  ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Plus className="w-3.5 h-3.5" />
                }
                Adicionar
              </button>
              <input ref={galleryInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp"
                className="hidden" onChange={handleGalleryFiles} />
            </div>

            {form.images.length === 0 ? (
              <button type="button" onClick={() => galleryInputRef.current?.click()}
                className="w-full flex flex-col items-center gap-3 py-10 border-2 border-dashed border-gray-200 rounded-xl hover:border-[#111111] hover:bg-gray-50 transition-all">
                <ImageIcon className="w-8 h-8 text-gray-300" />
                <div className="text-center">
                  <p className="text-sm font-bold text-gray-500">Adicionar fotos à galeria</p>
                  <p className="text-xs text-gray-400 mt-0.5">Seleccione até 8 imagens (JPG, PNG, WebP)</p>
                </div>
              </button>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-4 gap-3">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden bg-[#F5F0E8] border border-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`Galeria ${idx + 1}`} className="w-full h-full object-cover" />

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {/* Move left */}
                      {idx > 0 && (
                        <button type="button" onClick={() => moveGalleryImage(idx, idx - 1)}
                          className="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 text-xs font-black">
                          ←
                        </button>
                      )}
                      {/* Remove */}
                      <button type="button" onClick={() => removeGalleryImage(idx)}
                        className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600">
                        <X className="w-3.5 h-3.5" />
                      </button>
                      {/* Move right */}
                      {idx < form.images.length - 1 && (
                        <button type="button" onClick={() => moveGalleryImage(idx, idx + 1)}
                          className="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 text-xs font-black">
                          →
                        </button>
                      )}
                    </div>

                    {/* Position badge */}
                    <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-black/60 text-white text-[10px] font-black flex items-center justify-center">
                      {idx + 1}
                    </div>
                  </div>
                ))}

                {/* Add more slot */}
                {form.images.length < 8 && (
                  <button type="button" onClick={() => galleryInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-[#111111] hover:bg-gray-50 transition-all flex flex-col items-center justify-center gap-1 text-gray-300 hover:text-[#111111]">
                    <Plus className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Adicionar</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── VARIANTS ──────────────────────────────────────────── */}
          <div className={cardCls}>
            <div className="border-b border-gray-50 pb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#C9A96E]" /> Cores &amp; Stock
                </h3>
                <button type="button" onClick={() => addVariant()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111111] text-white rounded-xl text-xs font-bold hover:bg-[#FF6B35] transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Adicionar Cor
                </button>
              </div>
              <p className="text-xs text-gray-400">
                {form.variants.length === 0
                  ? 'Sem variantes — stock único para o produto'
                  : `${form.variants.length} cor${form.variants.length !== 1 ? 'es' : ''} · ${totalStock} unidades no total`
                }
              </p>
            </div>

            {/* Quick presets */}
            <div>
              <p className="text-xs font-bold text-gray-400 mb-2">Cores rápidas:</p>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map(preset => {
                  const added = form.variants.some(v => v.color === preset.color)
                  return (
                    <button key={preset.color} type="button"
                      onClick={() => addVariant(preset)}
                      disabled={added}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        added
                          ? 'opacity-40 cursor-not-allowed border-gray-200 text-gray-400'
                          : 'border-gray-200 text-gray-600 hover:border-[#111111] hover:text-[#111111]'
                      }`}>
                      <span className="w-3 h-3 rounded-full border border-gray-300 shrink-0"
                        style={{ background: preset.hex }} />
                      {preset.color}
                      {added && ' ✓'}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Variant rows */}
            {form.variants.length > 0 && (
              <div className="space-y-2">
                {/* Header */}
                <div className="grid grid-cols-12 gap-3 px-1">
                  <div className="col-span-1" />
                  <div className="col-span-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cor</div>
                  <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Código Hex</div>
                  <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Stock (unid.)</div>
                  <div className="col-span-1" />
                </div>

                {form.variants.map((v, idx) => (
                  <div key={idx}
                    className="grid grid-cols-12 gap-3 items-center bg-[#F8F8F6] rounded-xl px-3 py-3 border border-gray-100">

                    {/* Drag handle visual */}
                    <div className="col-span-1 flex justify-center">
                      <GripVertical className="w-4 h-4 text-gray-300" />
                    </div>

                    {/* Color name */}
                    <div className="col-span-4">
                      <input value={v.color}
                        onChange={e => updateVariant(idx, 'color', e.target.value)}
                        placeholder="Ex: Preto"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all" />
                    </div>

                    {/* Hex picker */}
                    <div className="col-span-3 flex items-center gap-2">
                      <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-gray-200 shrink-0 cursor-pointer">
                        <input type="color" value={v.hex}
                          onChange={e => updateVariant(idx, 'hex', e.target.value)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <div className="w-full h-full rounded-lg" style={{ background: v.hex }} />
                      </div>
                      <input value={v.hex}
                        onChange={e => updateVariant(idx, 'hex', e.target.value)}
                        placeholder="#111111"
                        className="w-full border border-gray-200 rounded-lg px-2 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] font-mono" />
                    </div>

                    {/* Stock */}
                    <div className="col-span-3">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
                        <button type="button"
                          onClick={() => updateVariant(idx, 'stock', Math.max(0, Number(v.stock) - 1))}
                          className="w-9 h-9 flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors text-lg font-black">
                          −
                        </button>
                        <input type="number" min="0" value={v.stock}
                          onChange={e => updateVariant(idx, 'stock', parseInt(e.target.value) || 0)}
                          className="flex-1 text-center text-sm font-black text-[#111111] focus:outline-none py-2 w-0" />
                        <button type="button"
                          onClick={() => updateVariant(idx, 'stock', Number(v.stock) + 1)}
                          className="w-9 h-9 flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors text-lg font-black">
                          +
                        </button>
                      </div>
                    </div>

                    {/* Remove */}
                    <div className="col-span-1 flex justify-center">
                      <button type="button" onClick={() => removeVariant(idx)}
                        className="w-8 h-8 flex items-center justify-center text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Total */}
                <div className="flex justify-end pt-1">
                  <span className="text-xs font-bold text-gray-500">
                    Total em stock: <span className="text-[#111111] font-black">{totalStock} unidades</span>
                  </span>
                </div>
              </div>
            )}

            {form.variants.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                <Palette className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                <p>Nenhuma variante adicionada.</p>
                <p className="text-xs mt-1">Use as cores rápidas ou clique em &quot;Adicionar Cor&quot;</p>
              </div>
            )}
          </div>

          {/* SEO */}
          <div className={cardCls}>
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3">
              SEO (opcional)
            </h3>
            <div>
              <label className={labelCls}>Meta Title</label>
              <input value={form.metaTitle} onChange={e => set('metaTitle', e.target.value)}
                placeholder="Título para motores de busca..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Meta Description</label>
              <textarea rows={2} value={form.metaDesc} onChange={e => set('metaDesc', e.target.value)}
                placeholder="Descrição para motores de busca..."
                className={`${inputCls} resize-none`} />
            </div>

            {/* Meta Pixel */}
            <div className="pt-3 border-t border-gray-50">
              <label className={labelCls}>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-[#1877F2] text-white text-[9px] font-black flex items-center justify-center">f</span>
                  Meta Pixel ID
                  <span className="text-[10px] text-gray-400 font-normal">(opcional)</span>
                </span>
              </label>
              <input
                value={form.metaPixelId}
                onChange={e => set('metaPixelId', e.target.value.replace(/\D/g, '').slice(0, 16))}
                placeholder="Ex: 123456789012345"
                maxLength={16}
                className={`${inputCls} font-mono tracking-wider`}
              />
              {form.metaPixelId && !/^\d{15,16}$/.test(form.metaPixelId) && (
                <p className="text-[11px] text-red-500 mt-1.5">⚠ Deve ter 15 ou 16 dígitos numéricos</p>
              )}
              {form.metaPixelId && /^\d{15,16}$/.test(form.metaPixelId) && (
                <p className="text-[11px] text-green-600 mt-1.5">✓ Pixel ID válido — será activado na página deste produto</p>
              )}
              <p className="text-[10px] text-gray-400 mt-1">
                Encontra o ID em: Meta Business Suite → Gestor de Eventos → Pixels
              </p>
            </div>
          </div>
        </div>

        {/* ── RIGHT column (1/3) ────────────────────────────────── */}
        <div className="space-y-5">

          {/* Visibility */}
          <div className={cardCls}>
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3">
              Visibilidade
            </h3>
            <Toggle checked={form.isActive}      onChange={v => set('isActive', v)}      label="Produto Activo" />
            <Toggle checked={form.isFeatured}    onChange={v => set('isFeatured', v)}    label="Destaque na Home" />
            <Toggle checked={form.isBestSeller}  onChange={v => set('isBestSeller', v)}  label="Mais Vendido" />
            <Toggle checked={form.freeShipping}  onChange={v => set('freeShipping', v)}  label="Frete Grátis incluído" />

            {/* Hero button */}
            <div className="pt-2 border-t border-gray-50">
              {form.isHero ? (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-amber-700">Em Destaque na Hero</p>
                    <p className="text-[10px] text-amber-600">Este produto aparece na secção principal da loja</p>
                  </div>
                  <button type="button"
                    onClick={async () => {
                      await fetch('/api/admin/products/set-hero', { method: 'DELETE' })
                      set('isHero', false)
                      toast('Destaque removido', 'success')
                    }}
                    className="text-[10px] text-amber-600 hover:text-red-500 font-bold underline whitespace-nowrap">
                    Remover
                  </button>
                </div>
              ) : (
                <button type="button" onClick={handleHeroClick} disabled={settingHero || heroModal.loading}
                  className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 text-xs font-bold text-gray-500 hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50 transition-all disabled:opacity-50">
                  <Star className="w-4 h-4" />
                  {settingHero ? 'A definir...' : 'Destacar na Hero'}
                </button>
              )}
            </div>
          </div>

          {/* Modal de confirmação Hero */}
          {heroModal.open && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-black text-[#111111]">Alterar Destaque na Hero?</h3>
                    {heroModal.currentName && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Actualmente: <strong>&quot;{heroModal.currentName}&quot;</strong> deixará de ser o destaque.
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  {heroModal.currentName
                    ? `Tens a certeza que queres substituir "${heroModal.currentName}" por "${form.name}" como produto principal da Hero?`
                    : `Confirmas que "${form.name}" deve ser o produto destacado na secção Hero da loja?`
                  }
                </p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setHeroModal({ open: false, currentName: null, loading: false })}
                    className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-600 hover:border-gray-400 transition-colors">
                    Cancelar
                  </button>
                  <button type="button" onClick={confirmSetHero}
                    className="flex-1 py-2.5 rounded-xl bg-[#111111] text-white text-sm font-black hover:bg-[#FF6B35] transition-colors">
                    Confirmar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Category & Price */}
          <div className={cardCls}>
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3">
              Categoria &amp; Preço
            </h3>
            <div>
              <label className={labelCls}>Categoria *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className={inputCls}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Preço Normal (Kz) *</label>
              <input type="number" min="0" step="0.01" value={form.price}
                onChange={e => set('price', e.target.value)} required placeholder="0" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Preço Promocional (Kz)</label>
              <input type="number" min="0" step="0.01" value={form.salePrice}
                onChange={e => set('salePrice', e.target.value)}
                placeholder="Deixe vazio se não houver" className={inputCls} />
              {form.salePrice && form.price && parseFloat(form.salePrice) < parseFloat(form.price) && (
                <p className="text-xs text-green-600 font-bold mt-1">
                  Desconto: -{Math.round((1 - parseFloat(form.salePrice) / parseFloat(form.price)) * 100)}%
                </p>
              )}
            </div>
          </div>

          {/* ── MAIN IMAGE ──────────────────────────────────────── */}
          <div className={cardCls}>
            <h3 className="font-black text-[#111111] text-sm uppercase tracking-wider border-b border-gray-50 pb-3">
              Imagem Principal
            </h3>

            {form.mainImage ? (
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#F5F0E8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.mainImage} alt="preview" className="w-full h-full object-cover" />
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity cursor-pointer rounded-xl">
                  <div className="text-white text-center">
                    <Upload className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs font-bold">Alterar</span>
                  </div>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleMainFile} />
                </label>
                {uploadingMain && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl">
                    <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  </div>
                )}
              </div>
            ) : (
              <label className="flex flex-col items-center gap-3 w-full py-10 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#111111] hover:bg-gray-50 transition-all">
                {uploadingMain ? (
                  <span className="w-6 h-6 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                    <div className="text-center">
                      <p className="text-sm font-bold text-gray-500">Imagem principal</p>
                      <p className="text-xs text-gray-400 mt-0.5">JPG, PNG ou WebP · Máx. 5MB</p>
                    </div>
                  </>
                )}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleMainFile} />
              </label>
            )}

            <p className="text-xs text-gray-400 text-center">
              Esta é a foto do card e thumbnail principal
            </p>
          </div>

          {/* Stock summary */}
          {form.variants.length > 0 && (
            <div className="bg-[#F5F0E8] rounded-2xl p-5">
              <h4 className="font-black text-[#111111] text-sm mb-3">Resumo de Stock</h4>
              <div className="space-y-2">
                {form.variants.map((v, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border border-gray-300 shrink-0"
                        style={{ background: v.hex }} />
                      <span className="text-[#111111] font-medium">{v.color || `Cor ${i + 1}`}</span>
                    </div>
                    <span className={`font-black text-sm ${Number(v.stock) === 0 ? 'text-red-500' : Number(v.stock) < 5 ? 'text-amber-500' : 'text-green-600'}`}>
                      {Number(v.stock)} un.
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#C9A96E]/20 flex justify-between text-sm font-black text-[#111111]">
                  <span>Total</span>
                  <span>{totalStock} unidades</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Actions bar ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between bg-white rounded-2xl px-6 py-4 border border-gray-100">
        <button type="button" onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-[#111111] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Cancelar
        </button>
        <button type="submit" disabled={saving}
          className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3 rounded-xl font-black text-sm hover:bg-[#FF6B35] transition-colors disabled:opacity-50">
          {saving
            ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A guardar...</>
            : <><Save className="w-4 h-4" /> Guardar Produto</>
          }
        </button>
      </div>
    </form>
  )
}
