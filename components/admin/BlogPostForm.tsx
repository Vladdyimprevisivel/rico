'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Eye, EyeOff, Globe, FileText, Image, Tag, User, AlignLeft } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

const BLOG_CATEGORIES = ['Novidades', 'Tendências', 'Ofertas', 'Guias', 'Estilo', 'Lifestyle']

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

interface Post {
  id?: number
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  category: string
  status: 'draft' | 'published'
  authorName: string
}

interface Props {
  initialData?: Post
  mode: 'create' | 'edit'
}

const inputCls  = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#111111] transition-all'
const labelCls  = 'block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5'
const sectionCls = 'bg-white rounded-2xl border border-gray-100 p-6 space-y-5'

export default function BlogPostForm({ initialData, mode }: Props) {
  const router  = useRouter()
  const { toast } = useToast()

  const [post, setPost] = useState<Post>(initialData || {
    title: '', slug: '', excerpt: '', content: '',
    coverImage: '', category: 'Novidades', status: 'draft', authorName: 'RICO Store',
  })
  const [slugLocked, setSlugLocked] = useState(mode === 'edit')
  const [saving, setSaving]         = useState(false)
  const [preview, setPreview]       = useState(false)

  // Auto-generate slug from title when unlocked
  useEffect(() => {
    if (!slugLocked && post.title) {
      setPost(p => ({ ...p, slug: slugify(p.title) }))
    }
  }, [post.title, slugLocked])

  const set = (field: keyof Post) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setPost(p => ({ ...p, [field]: e.target.value }))

  const handleSave = async (saveStatus?: 'draft' | 'published') => {
    if (!post.title.trim() || !post.slug.trim()) return toast('Título e slug são obrigatórios', 'error')
    setSaving(true)

    const payload = { ...post, status: saveStatus || post.status }
    let res: Response

    if (mode === 'edit' && post.id) {
      res = await fetch(`/api/blog/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } else {
      res = await fetch('/api/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    }

    setSaving(false)
    if (!res.ok) {
      const err = await res.json()
      return toast(err.error || 'Erro ao guardar', 'error')
    }

    toast(saveStatus === 'published' ? 'Artigo publicado!' : 'Rascunho guardado', 'success')
    router.push('/admin/blog')
  }

  return (
    <div className="space-y-6 max-w-5xl">

      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#111111]">
            {mode === 'edit' ? 'Editar Artigo' : 'Novo Artigo'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Status: <span className={`font-bold ${post.status === 'published' ? 'text-green-600' : 'text-amber-600'}`}>
              {post.status === 'published' ? 'Publicado' : 'Rascunho'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setPreview(v => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm font-bold text-[#111111] hover:border-[#111111] transition-colors">
            {preview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {preview ? 'Editar' : 'Pré-visualizar'}
          </button>
          <button onClick={() => handleSave('draft')} disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 border-2 border-[#111111] rounded-xl text-sm font-bold text-[#111111] hover:bg-gray-100 transition-colors disabled:opacity-50">
            <FileText className="w-4 h-4" /> Guardar Rascunho
          </button>
          <button onClick={() => handleSave('published')} disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] text-white rounded-xl text-sm font-black hover:bg-[#FF6B35] transition-colors disabled:opacity-50">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> A guardar...</>
              : <><Globe className="w-4 h-4" /> Publicar</>
            }
          </button>
        </div>
      </div>

      {preview ? (
        /* ── Preview ── */
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {post.coverImage && (
            <div className="relative h-64 overflow-hidden bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt="Cover" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-8 max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest">{post.category}</span>
            </div>
            <h1 className="text-3xl font-black text-[#111111] mb-4">{post.title || 'Título do artigo'}</h1>
            {post.excerpt && <p className="text-gray-500 text-base leading-relaxed mb-8 border-l-4 border-[#FF6B35] pl-4">{post.excerpt}</p>}
            <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
              {post.content || <span className="text-gray-300 italic">Conteúdo do artigo aparecerá aqui...</span>}
            </div>
          </div>
        </div>
      ) : (
        /* ── Editor ── */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main content (2/3) */}
          <div className="lg:col-span-2 space-y-5">

            <div className={sectionCls}>
              <div>
                <label className={labelCls}>
                  <FileText className="w-3 h-3 inline mr-1" /> Título *
                </label>
                <input value={post.title} onChange={set('title')}
                  placeholder="Título do artigo"
                  className={`${inputCls} text-lg font-bold`} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={labelCls + ' mb-0'}>Slug *</label>
                  <button type="button" onClick={() => setSlugLocked(v => !v)}
                    className="text-[10px] font-bold text-[#FF6B35] hover:underline">
                    {slugLocked ? '🔒 Editar' : '🔓 Travar'}
                  </button>
                </div>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#111111]">
                  <span className="px-3 text-xs text-gray-400 bg-gray-50 border-r border-gray-200 h-full flex items-center py-3 shrink-0">
                    /blog/
                  </span>
                  <input value={post.slug} onChange={set('slug')} disabled={slugLocked}
                    placeholder="meu-artigo"
                    className="flex-1 px-3 py-3 text-sm focus:outline-none disabled:bg-gray-50 disabled:text-gray-400" />
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  <AlignLeft className="w-3 h-3 inline mr-1" /> Resumo / Excerpt
                </label>
                <textarea rows={2} value={post.excerpt} onChange={set('excerpt')}
                  placeholder="Breve descrição do artigo (aparece na listagem e nas meta tags)"
                  className={`${inputCls} resize-none`} />
              </div>
            </div>

            {/* Content editor */}
            <div className={sectionCls}>
              <label className={labelCls}>Conteúdo do Artigo</label>
              <textarea
                rows={20}
                value={post.content}
                onChange={set('content')}
                placeholder={`Escreva o conteúdo do artigo aqui...\n\nSuporta parágrafos separados por linha em branco.\nUse quebras de linha para estruturar o texto.\n\nEXEMPLO:\nIntrodução ao tema...\n\nPrimeiro tópico importante...\n\nConclusão...`}
                className={`${inputCls} resize-y font-mono text-xs leading-relaxed`}
              />
              <p className="text-xs text-gray-400">
                {post.content.length} caracteres · {post.content.split('\n').filter(l => l.trim()).length} linhas
              </p>
            </div>
          </div>

          {/* Sidebar (1/3) */}
          <div className="space-y-5">

            {/* Cover image */}
            <div className={sectionCls}>
              <label className={labelCls}>
                <Image className="w-3 h-3 inline mr-1" /> Imagem de Capa
              </label>
              {post.coverImage && (
                <div className="relative h-36 rounded-xl overflow-hidden bg-gray-100 mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                </div>
              )}
              <input value={post.coverImage} onChange={set('coverImage')}
                placeholder="https://... (URL da imagem)"
                className={inputCls} />
              <p className="text-[10px] text-gray-400">
                Use o Unsplash ou outro serviço de imagens. Dimensão recomendada: 1200×600px.
              </p>
            </div>

            {/* Meta */}
            <div className={sectionCls}>
              <div>
                <label className={labelCls}>
                  <Tag className="w-3 h-3 inline mr-1" /> Categoria
                </label>
                <select value={post.category} onChange={set('category')} className={inputCls}>
                  {BLOG_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className={labelCls}>
                  <User className="w-3 h-3 inline mr-1" /> Autor
                </label>
                <input value={post.authorName} onChange={set('authorName')}
                  placeholder="Nome do autor"
                  className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Status</label>
                <select value={post.status} onChange={set('status')} className={inputCls}>
                  <option value="draft">📝 Rascunho</option>
                  <option value="published">🌐 Publicado</option>
                </select>
              </div>
            </div>

            {/* Save shortcuts */}
            <div className="bg-[#111111] rounded-2xl p-5 space-y-3">
              <p className="text-white font-black text-sm">Guardar</p>
              <button onClick={() => handleSave(post.status)} disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-white text-[#111111] py-3 rounded-xl font-black text-sm hover:bg-[#F5F0E8] transition-colors disabled:opacity-60">
                <Save className="w-4 h-4" /> Guardar Alterações
              </button>
              {post.status === 'draft' && (
                <button onClick={() => handleSave('published')} disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-[#FF6B35] text-white py-3 rounded-xl font-black text-sm hover:bg-[#e55a25] transition-colors disabled:opacity-60">
                  <Globe className="w-4 h-4" /> Publicar Agora
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
