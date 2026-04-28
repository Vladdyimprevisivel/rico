export const dynamic = 'force-dynamic'

import Image from 'next/image'
import Link from 'next/link'
import { Headphones, Monitor, Volume2, Smartphone, ArrowRight } from 'lucide-react'
import { prisma } from '@/lib/db'
import ProductCard from '@/components/store/ProductCard'
import NewsletterSection from '@/components/store/NewsletterSection'
import TestimonialsSection from '@/components/store/TestimonialsSection'
import Button from '@/components/ui/Button'

async function getData() {
  const [bestSellers, featured] = await Promise.all([
    prisma.product.findMany({ where: { isBestSeller: true, isActive: true }, take: 4, orderBy: { createdAt: 'desc' } }),
    prisma.product.findMany({ where: { isFeatured: true, isActive: true }, take: 8, orderBy: { createdAt: 'desc' } }),
  ])
  return { bestSellers, featured }
}

const categories = [
  { label: 'Áudio', icon: Headphones, href: '/products?category=Áudio' },
  { label: 'Gear', icon: Monitor, href: '/products?category=Gear' },
  { label: 'Tecnologia', icon: Smartphone, href: '/products?category=Tecnologia' },
  { label: 'Acessórios', icon: Volume2, href: '/products?category=Acessórios' },
]

const blogPosts = [
  {
    title: '5 Gadgets que vão transformar sua produtividade em 2025',
    excerpt: 'Descubra os dispositivos que estão revolucionando o trabalho remoto e aumentando a eficiência.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=240&fit=crop',
    date: '20 Abr 2025',
  },
  {
    title: 'Como escolher o headphone ideal para cada situação',
    excerpt: 'Guia completo para você escolher entre over-ear, on-ear e in-ear conforme o seu uso.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=240&fit=crop',
    date: '15 Abr 2025',
  },
  {
    title: 'Smartwatch 2025: o que olhar antes de comprar',
    excerpt: 'Avaliamos os principais critérios para você fazer a melhor escolha no mercado atual.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=240&fit=crop',
    date: '10 Abr 2025',
  },
]

export default async function HomePage() {
  const { bestSellers, featured } = await getData()

  return (
    <>
      {/* HERO */}
      <section className="bg-[#1A1A2E] min-h-[88vh] flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
          <div>
            <span className="inline-flex items-center gap-2 bg-[#FF6B35]/10 text-[#FF6B35] px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              ✨ Novo Chegou
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
              Smart Living<br /><span className="text-[#FF6B35]">Starts Here</span>
            </h1>
            <p className="text-gray-400 mt-5 text-lg max-w-md leading-relaxed">
              Descubra os melhores eletrônicos e gadgets para elevar sua vida digital ao próximo nível.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link href="/products">
                <Button size="lg">Explorar Produtos <ArrowRight className="w-4 h-4" /></Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" size="lg">Sobre Nós</Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 mt-10">
              {[['12+', 'Produtos'], ['500+', 'Clientes'], ['⭐ 4.5', 'Avaliação']].map(([num, label]) => (
                <div key={label} className="bg-white/5 rounded-xl px-5 py-3 text-center">
                  <div className="text-xl font-bold text-white">{num}</div>
                  <div className="text-gray-400 text-xs">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative flex justify-center">
            <div className="relative w-80 h-80 lg:w-96 lg:h-96">
              <Image
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop"
                alt="Produto em destaque"
                fill
                className="object-cover rounded-2xl"
                priority
              />
              <div className="absolute -bottom-4 -left-4 bg-[#FF6B35] text-white rounded-xl px-4 py-2 shadow-lg">
                <div className="text-xs font-medium">Mais Vendido</div>
                <div className="text-sm font-bold">Earphones Pro</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Explore por Categoria</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(({ label, icon: Icon, href }) => (
              <Link key={label} href={href}
                className="group flex flex-col items-center gap-3 bg-gray-50 rounded-xl p-6 hover:bg-[#FF6B35] transition-colors duration-200">
                <Icon className="w-8 h-8 text-[#FF6B35] group-hover:text-white transition-colors" />
                <span className="font-semibold text-gray-700 group-hover:text-white transition-colors">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BANNER PROMO */}
      <section className="py-10 bg-gradient-to-r from-[#FF6B35] to-[#E55A24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white text-xl font-bold">🔥 Ofertas por Tempo Limitado! Aproveite descontos exclusivos nos melhores produtos.</p>
          <Link href="/products">
            <button className="bg-white text-[#FF6B35] font-bold px-6 py-2.5 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap">
              Ver Ofertas
            </button>
          </Link>
        </div>
      </section>

      {/* MAIS VENDIDOS */}
      {bestSellers.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Mais Vendidos</h2>
              <Link href="/products?bestSeller=true" className="text-[#FF6B35] font-medium hover:underline flex items-center gap-1 text-sm">
                Ver Mais <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {bestSellers.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* EM DESTAQUE */}
      {featured.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Em Destaque</h2>
              <Link href="/products?featured=true" className="text-[#FF6B35] font-medium hover:underline flex items-center gap-1 text-sm">
                Ver Mais <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <NewsletterSection />
      <TestimonialsSection />

      {/* BLOG */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900">Blog & Dicas</h2>
            <p className="text-gray-500 mt-1">Fique por dentro das novidades tecnológicas</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.map(post => (
              <article key={post.title} className="group rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
                <div className="relative h-48">
                  <Image src={post.image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-5">
                  <p className="text-xs text-gray-400 mb-2">{post.date}</p>
                  <h3 className="font-bold text-gray-900 mb-2 leading-snug">{post.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{post.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
