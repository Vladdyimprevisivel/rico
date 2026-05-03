export const dynamic = 'force-dynamic'

import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, Calendar, User, Tag, ArrowLeft, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Metadata } from 'next'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data: post } = await supabase.from('BlogPost').select('title, excerpt, coverImage').eq('slug', params.slug).single()
  if (!post) return {}
  return {
    title: `${post.title} | Blog RICO Store`,
    description: post.excerpt || '',
    openGraph: post.coverImage ? { images: [post.coverImage] } : {},
  }
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('pt-AO', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

export default async function BlogPostPage({ params }: Props) {
  const { data: post } = await supabase
    .from('BlogPost')
    .select('*')
    .eq('slug', params.slug)
    .eq('status', 'published')
    .single()

  if (!post) notFound()

  // Related posts
  const { data: related } = await supabase
    .from('BlogPost')
    .select('*')
    .eq('status', 'published')
    .eq('category', post.category)
    .neq('slug', params.slug)
    .limit(3)

  const readingTime = Math.max(1, Math.ceil((post.content || '').split(' ').length / 200))

  return (
    <div className="min-h-screen bg-[#F8F8F6]">

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400">
            <Link href="/" className="hover:text-[#111111] transition-colors">Início</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/blog" className="hover:text-[#111111] transition-colors">Blog</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#111111] font-semibold truncate max-w-[200px]">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Cover image */}
      {post.coverImage && (
        <div className="relative h-56 sm:h-80 bg-[#F5F0E8] overflow-hidden">
          <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      )}

      {/* Article */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Meta */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 mb-8">

          {/* Category + reading time */}
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            <Link href={`/blog?category=${post.category}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] bg-[#FFF4F0] px-3 py-1.5 rounded-full hover:bg-[#FF6B35] hover:text-white transition-colors">
              <Tag className="w-3 h-3" /> {post.category}
            </Link>
            <span className="text-xs text-gray-400">· {readingTime} min de leitura</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-[#111111] leading-tight mb-5">{post.title}</h1>

          {post.excerpt && (
            <p className="text-gray-500 text-base sm:text-lg leading-relaxed mb-7 border-l-4 border-[#FF6B35] pl-5">
              {post.excerpt}
            </p>
          )}

          {/* Author + date */}
          <div className="flex items-center gap-4 pt-5 border-t border-gray-100">
            <div className="w-10 h-10 rounded-full bg-[#111111] flex items-center justify-center text-white font-black text-sm shrink-0">
              {post.authorName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <User className="w-3 h-3" /> {post.authorName}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                <Calendar className="w-3 h-3" /> {formatDate(post.publishedAt || post.createdAt)}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="mt-8 prose prose-sm sm:prose max-w-none">
            <div className="text-gray-600 leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {post.content || <span className="text-gray-300 italic">Conteúdo em breve.</span>}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4">
            <Link href="/blog"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#111111] hover:text-[#FF6B35] transition-colors">
              <ArrowLeft className="w-4 h-4" /> Voltar ao Blog
            </Link>
            <Link href="/products"
              className="inline-flex items-center gap-2 bg-[#111111] text-white px-6 py-3 rounded-full text-sm font-black hover:bg-[#FF6B35] transition-colors">
              Ver Produtos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Related posts */}
        {related && related.length > 0 && (
          <div>
            <h2 className="font-black text-[#111111] text-xl mb-5">Artigos Relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map(r => (
                <Link key={r.id} href={`/blog/${r.slug}`} className="group block">
                  <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300">
                    <div className="relative h-36 bg-[#F5F0E8]">
                      {r.coverImage && (
                        <Image src={r.coverImage} alt={r.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-bold text-[#FF6B35] uppercase tracking-wider mb-1">{r.category}</p>
                      <h3 className="font-black text-[#111111] text-sm leading-snug line-clamp-2">{r.title}</h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
