'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, Globe, FileText, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'

interface Post {
  id: number
  title: string
  slug: string
  excerpt: string
  coverImage: string
  category: string
  status: string
  authorName: string
  publishedAt: string | null
  createdAt: string
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

export default function AdminBlogPage() {
  const [posts, setPosts]     = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus]   = useState('all')
  const [page, setPage]       = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal]     = useState(0)
  const { toast } = useToast()

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '10', status })
    const res    = await fetch(`/api/blog?${params}`)
    const data   = await res.json()
    setPosts(data.posts || [])
    setTotal(data.total || 0)
    setTotalPages(data.totalPages || 1)
    setLoading(false)
  }, [page, status])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  const deletePost = async (post: Post) => {
    if (!confirm(`Eliminar "${post.title}"?`)) return
    await fetch(`/api/blog/${post.id}`, { method: 'DELETE' })
    toast('Artigo eliminado', 'success')
    fetchPosts()
  }

  const toggleStatus = async (post: Post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published'
    await fetch(`/api/blog/${post.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    toast(newStatus === 'published' ? 'Artigo publicado!' : 'Movido para rascunho', 'success')
    fetchPosts()
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#111111]">Blog</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} artigo{total !== 1 ? 's' : ''} no total</p>
        </div>
        <Link href="/admin/blog/new">
          <button className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#FF6B35] transition-colors">
            <Plus className="w-4 h-4" /> Novo Artigo
          </button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'Todos' },
          { value: 'published', label: '🌐 Publicados' },
          { value: 'draft', label: '📝 Rascunhos' },
        ].map(f => (
          <button key={f.value} onClick={() => { setStatus(f.value); setPage(1) }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              status === f.value
                ? 'bg-[#111111] text-white'
                : 'bg-white border border-gray-200 text-gray-500 hover:border-[#111111] hover:text-[#111111]'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Posts list */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="w-20 h-16 rounded-xl bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="p-14 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-gray-300" />
            </div>
            <p className="font-black text-[#111111] mb-1">Nenhum artigo ainda</p>
            <p className="text-gray-400 text-sm mb-4">Cria o teu primeiro artigo de blog</p>
            <Link href="/admin/blog/new"
              className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#FF6B35] transition-colors">
              <Plus className="w-4 h-4" /> Criar Artigo
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {posts.map(post => (
              <div key={post.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                {/* Cover thumbnail */}
                <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F5F0E8] shrink-0">
                  {post.coverImage
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <FileText className="w-6 h-6" />
                      </div>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      post.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {post.status === 'published' ? '🌐 Publicado' : '📝 Rascunho'}
                    </span>
                    <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-wider">{post.category}</span>
                  </div>
                  <h3 className="font-bold text-[#111111] text-sm truncate">{post.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {post.authorName} · {formatDate(post.createdAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => toggleStatus(post)}
                    title={post.status === 'published' ? 'Mover para rascunho' : 'Publicar'}
                    className={`p-1.5 rounded-lg transition-colors ${
                      post.status === 'published'
                        ? 'text-green-500 hover:bg-green-50'
                        : 'text-gray-400 hover:bg-gray-100'
                    }`}>
                    <Globe className="w-4 h-4" />
                  </button>
                  <Link href={`/blog/${post.slug}`} target="_blank"
                    className="p-1.5 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link href={`/admin/blog/${post.id}/edit`}
                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button onClick={() => deletePost(post)}
                    className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3.5 border-t border-gray-50 flex items-center justify-between text-sm text-gray-400">
            <span>Página {page} de {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center disabled:opacity-30 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center disabled:opacity-30 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
