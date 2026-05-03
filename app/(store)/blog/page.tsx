export const dynamic = 'force-dynamic'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blog | RICO Store',
  description: 'Artigos, tendências e novidades da RICO Store Angola.',
}

const BLOG_CATEGORIES = ['Todos', 'Novidades', 'Tendências', 'Ofertas', 'Guias', 'Estilo', 'Lifestyle']

interface SearchProps { searchParams: { category?: string; page?: string } }

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

export default async function BlogPage({ searchParams }: SearchProps) {
  const category = searchParams.category || 'Todos'
  const page     = parseInt(searchParams.page || '1')
  const limit    = 9
  const from     = (page - 1) * limit

  let query = supabase
    .from('BlogPost')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('publishedAt', { ascending: false })
    .range(from, from + limit - 1)

  if (category !== 'Todos') query = query.eq('category', category)

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count || 0) / limit)

  const [featured, ...rest] = posts || []

  return (
    <div className="min-h-screen bg-[#F8F8F6]">

      {/* Hero */}
      <div className="bg-[#111111] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Blog</p>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Artigos &amp; Novidades</h1>
          <p className="text-gray-400 text-sm max-w-sm mx-auto">
            Tendências, dicas e novidades da RICO Store directamente para si
          </p>
        </div>
      </div>

      {/* Category filter */}
      <div className="sticky top-[88px] z-20 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto scrollbar-none py-3">
            {BLOG_CATEGORIES.map(cat => {
              const active = category === cat
              return (
                <Link key={cat} href={`/blog${cat !== 'Todos' ? `?category=${cat}` : ''}`}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'text-gray-500 hover:text-[#111111]'
                  }`}>
                  {cat}
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">

        {(!posts || posts.length === 0) ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-gray-300" />
            </div>
            <h3 className="font-black text-[#111111] text-lg mb-1">Nenhum artigo ainda</h3>
            <p className="text-gray-400 text-sm">Os primeiros artigos serão publicados em breve.</p>
          </div>
        ) : (
          <>
            {/* Featured post */}
            {featured && page === 1 && (
              <Link href={`/blog/${featured.slug}`} className="group block mb-10">
                <div className="relative bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-500">
                  <div className="grid grid-cols-1 lg:grid-cols-2">
                    <div className="relative h-64 lg:h-auto min-h-[280px] bg-[#F5F0E8]">
                      {featured.coverImage ? (
                        <Image src={featured.coverImage} alt={featured.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <BookOpen className="w-16 h-16 text-gray-200" />
                        </div>
                      )}
                      <span className="absolute top-4 left-4 bg-[#FF6B35] text-white text-xs font-bold px-3 py-1.5 rounded-full">
                        ⭐ Destaque
                      </span>
                    </div>
                    <div className="p-8 lg:p-10 flex flex-col justify-center">
                      <span className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">{featured.category}</span>
                      <h2 className="text-2xl sm:text-3xl font-black text-[#111111] leading-tight mb-4">{featured.title}</h2>
                      {featured.excerpt && (
                        <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">{featured.excerpt}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-[#111111]">{featured.authorName}</p>
                          <p className="text-xs text-gray-400">{formatDate(featured.publishedAt || featured.createdAt)}</p>
                        </div>
                        <span className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-full text-xs font-black group-hover:bg-[#FF6B35] transition-colors">
                          Ler Mais <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Rest grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {(page > 1 ? posts : rest).map(post => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                    <article className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 h-full flex flex-col">
                      <div className="relative h-48 overflow-hidden bg-[#F5F0E8] shrink-0">
                        {post.coverImage ? (
                          <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-10 h-10 text-gray-200" />
                          </div>
                        )}
                        <span className="absolute top-3 left-3 bg-[#111111] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                          {post.category}
                        </span>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <p className="text-xs text-gray-400 mb-2">{formatDate(post.publishedAt || post.createdAt)}</p>
                        <h3 className="font-black text-[#111111] text-base leading-snug mb-2 line-clamp-2 flex-1">{post.title}</h3>
                        {post.excerpt && (
                          <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-4">{post.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
                          <span className="text-xs text-gray-400 font-medium">{post.authorName}</span>
                          <span className="text-xs font-black text-[#FF6B35] group-hover:text-[#111111] transition-colors flex items-center gap-1">
                            Ler <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                {page > 1 && (
                  <Link href={`/blog?${new URLSearchParams({ ...(category !== 'Todos' ? { category } : {}), page: String(page - 1) })}`}
                    className="px-5 py-2.5 border-2 border-[#111111] rounded-full text-sm font-bold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors">
                    ← Anterior
                  </Link>
                )}
                <span className="text-sm text-gray-400 px-4">Página {page} de {totalPages}</span>
                {page < totalPages && (
                  <Link href={`/blog?${new URLSearchParams({ ...(category !== 'Todos' ? { category } : {}), page: String(page + 1) })}`}
                    className="px-5 py-2.5 bg-[#111111] rounded-full text-sm font-bold text-white hover:bg-[#FF6B35] transition-colors">
                    Próxima →
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
