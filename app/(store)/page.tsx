export const dynamic = 'force-dynamic'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Shirt, Home, Sparkles, Package } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/store/ProductCard'
import NewsletterSection from '@/components/store/NewsletterSection'
import TestimonialsSection from '@/components/store/TestimonialsSection'

async function getData() {
  const [{ data: bestSellers }, { data: featured }, { data: heroRows }, { data: leads }] = await Promise.all([
    supabase.from('Product').select('*').eq('isBestSeller', true).eq('isActive', true).order('createdAt', { ascending: false }).limit(4),
    supabase.from('Product').select('*').eq('isFeatured', true).eq('isActive', true).order('createdAt', { ascending: false }).limit(8),
    supabase.from('Product').select('id,name,slug,price,salePrice,mainImage,category').eq('isHero', true).eq('isActive', true).limit(1),
    supabase.from('Lead').select('productId').gte('createdAt', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
  ])

  // ── Hero: manual primeiro, depois auto por performance ─────────────
  let hero = heroRows?.[0] ?? null

  if (!hero && leads && leads.length > 0) {
    // Conta leads por produto
    const countMap: Record<number, number> = {}
    leads.forEach(l => { if (l.productId) countMap[l.productId] = (countMap[l.productId] || 0) + 1 })
    const counts = Object.values(countMap)
    const avg = counts.reduce((s, c) => s + c, 0) / Math.max(counts.length, 1)
    const [topId, topCount] = Object.entries(countMap).sort((a, b) => Number(b[1]) - Number(a[1]))[0] ?? []
    // Auto-destaque só se o produto tiver 50% acima da média
    if (topId && Number(topCount) > avg * 1.5) {
      const { data: topProduct } = await supabase
        .from('Product')
        .select('id,name,slug,price,salePrice,mainImage,category')
        .eq('id', Number(topId))
        .eq('isActive', true)
        .single()
      hero = topProduct ?? null
    }
  }

  return { bestSellers: bestSellers || [], featured: featured || [], hero }
}

const categories = [
  {
    label: 'Moda & Estilo',
    desc: 'Roupas, sapatos e acessórios de classe A para o seu dia a dia.',
    icon: Shirt,
    href: '/products?category=Moda',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    bg: '#FFF4F0',
  },
  {
    label: 'Casa & Deco',
    desc: 'Mobiliário, decoração e utilidades para a sua casa dos sonhos.',
    icon: Home,
    href: '/products?category=Casa',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
    bg: '#F0F4FF',
  },
  {
    label: 'Beleza & Cuidado',
    desc: 'Skincare, perfumes e cosméticos de marcas premium.',
    icon: Sparkles,
    href: '/products?category=Beleza',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop',
    bg: '#FFF0F8',
  },
  {
    label: 'Lifestyle',
    desc: 'Gadgets, viagem, desporto e tudo para o seu estilo de vida.',
    icon: Package,
    href: '/products?category=Lifestyle',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    bg: '#F0FFF4',
  },
]

const blogPosts = [
  {
    title: 'Hot Picks da Semana',
    excerpt: 'Descubra os produtos mais cobiçados desta semana e aproveite as melhores ofertas antes que esgotem.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=360&fit=crop',
    date: '20 Abr 2025',
    category: 'Tendências',
  },
  {
    title: 'Novos Produtos em Destaque',
    excerpt: 'Fique por dentro dos lançamentos mais recentes que chegaram à RICO Store este mês.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=360&fit=crop',
    date: '15 Abr 2025',
    category: 'Novidades',
  },
  {
    title: 'Novas Ofertas Esta Semana',
    excerpt: 'Promoções relâmpago nos melhores produtos. Não perca estas oportunidades exclusivas.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=360&fit=crop',
    date: '10 Abr 2025',
    category: 'Ofertas',
  },
]

const avatars = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
]

export default async function HomePage() {
  const { bestSellers, featured, hero } = await getData()

  return (
    <div className="bg-white">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="bg-[#F5F0E8] flex items-center pt-10 pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

            {/* Left — text */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 bg-white text-[#111111] text-xs font-bold px-4 py-2 rounded-full mb-6 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
                Nova Colecção 2025
              </span>

              <h1 className="text-[2.8rem] sm:text-[3.8rem] lg:text-[5rem] font-black text-[#111111] leading-[1.05] tracking-tight mb-5">
                O Melhor<br />
                Estilo de<br />
                <span className="italic font-black text-[#111111]">Vida</span>
                <span className="text-[#FF6B35]">.</span>
              </h1>

              <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-8 max-w-sm mx-auto lg:mx-0">
                Produtos premium cuidadosamente seleccionados para quem exige qualidade, design e entrega directa em Angola.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-10">
                <Link href="/products"
                  className="inline-flex items-center gap-2 bg-[#111111] text-white px-7 py-3.5 rounded-full font-bold text-sm hover:bg-[#FF6B35] transition-colors duration-300">
                  Explorar Loja <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/about"
                  className="inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-7 py-3.5 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
                  Sobre Nós
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-center lg:justify-start gap-0">
                <div className="flex -space-x-3 mr-4">
                  {avatars.map((src, i) => (
                    <img key={i} src={src} alt="Cliente"
                      className="w-9 h-9 rounded-full border-2 border-[#F5F0E8] object-cover" />
                  ))}
                </div>
                <div className="flex items-center gap-4 sm:gap-6 divide-x divide-gray-300">
                  <div className="pr-4 sm:pr-6">
                    <div className="text-base sm:text-lg font-black text-[#111111]">1.2K+</div>
                    <div className="text-[10px] sm:text-xs text-gray-500">Clientes</div>
                  </div>
                  <div className="px-4 sm:px-6">
                    <div className="text-base sm:text-lg font-black text-[#111111]">500+</div>
                    <div className="text-[10px] sm:text-xs text-gray-500">Produtos</div>
                  </div>
                  <div className="pl-4 sm:pl-6">
                    <div className="text-base sm:text-lg font-black text-[#111111]">4.9★</div>
                    <div className="text-[10px] sm:text-xs text-gray-500">Avaliação</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right — hero product image (only visible on lg+) */}
            <div className="relative hidden lg:flex items-center justify-center">
              {/* Circle background */}
              <div className="absolute w-[360px] h-[360px] xl:w-[420px] xl:h-[420px] rounded-full bg-white/60" />

              <div className="relative z-10">
                <Image
                  src={hero?.mainImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=540&h=560&fit=crop'}
                  alt={hero?.name || 'RICO Premium Product'}
                  width={440}
                  height={460}
                  className="object-cover rounded-[2.5rem] shadow-2xl"
                  priority
                />

                {/* Floating card — bottom left (product info) */}
                {hero ? (
                  <Link href={`/products/${hero.slug}`}
                    className="absolute -bottom-4 left-0 bg-white rounded-2xl shadow-xl px-4 py-3 min-w-[160px] hover:shadow-2xl transition-shadow">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">Em Destaque</p>
                    <p className="font-black text-gray-900 text-sm leading-snug line-clamp-1">{hero.name}</p>
                    <p className="text-[#FF6B35] font-black text-sm mt-0.5">
                      {(hero.salePrice ?? hero.price).toLocaleString('pt-AO')} Kz
                    </p>
                  </Link>
                ) : (
                  <div className="absolute -bottom-4 left-0 bg-white rounded-2xl shadow-xl px-4 py-3 min-w-[150px]">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">Mais Vendido</p>
                    <p className="font-black text-gray-900 text-sm">Produto Premium</p>
                    <p className="text-[#FF6B35] font-black text-sm mt-0.5">Ver Loja</p>
                  </div>
                )}

                {/* Floating badge — top right */}
                <div className="absolute -top-4 right-0 bg-[#111111] text-white rounded-2xl shadow-xl px-4 py-3">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">Entrega</p>
                  <p className="font-black text-sm">Rápida ⚡</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── BRAND STRIP ──────────────────────────────────────── */}
      <section className="py-8 border-y border-gray-100 bg-white overflow-hidden">
        <div className="flex items-center gap-10 sm:gap-14 opacity-40 overflow-x-auto px-6 sm:px-10 pb-1 scrollbar-none justify-start sm:justify-center">
          {['GUCCI', 'PRADA', 'SAMSUNG', 'SONY', 'NIKE', 'APPLE'].map(brand => (
            <span key={brand} className="text-base sm:text-lg font-black tracking-widest text-gray-900 whitespace-nowrap shrink-0">
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ───────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Categorias</p>
              <h2 className="text-4xl font-black text-[#111111] leading-tight">
                Explore as<br />Nossas Colecções
              </h2>
            </div>
            <Link href="/products"
              className="hidden sm:inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-6 py-3 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
              Ver Tudo <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 2×2 grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {categories.map(cat => (
              <Link key={cat.label} href={cat.href} className="group block">
                <div className="relative rounded-3xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-500 min-h-[220px] flex items-center"
                  style={{ background: cat.bg }}>

                  {/* Arrow icon top-right */}
                  <div className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#111111] flex items-center justify-center group-hover:bg-[#FF6B35] transition-colors duration-300">
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </div>

                  {/* Text left */}
                  <div className="relative z-10 p-8 flex-1 max-w-[55%]">
                    <h3 className="font-black text-[#111111] text-2xl leading-tight mb-2">{cat.label}</h3>
                    <p className="text-gray-500 text-xs leading-relaxed mb-5">{cat.desc}</p>
                    <span className="inline-flex items-center gap-2 bg-[#111111] text-white text-xs font-bold px-5 py-2.5 rounded-full group-hover:bg-[#FF6B35] transition-colors duration-300">
                      Explorar <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>

                  {/* Image right — overflow bottom */}
                  <div className="absolute right-0 bottom-0 w-[48%] h-[130%] overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROMO BANNER ─────────────────────────────────────── */}
      <section className="py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#111111] rounded-3xl overflow-hidden relative">
            <div className="absolute inset-0 overflow-hidden opacity-10">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="absolute rounded-full border border-white"
                  style={{ width: `${200 + i * 80}px`, height: `${200 + i * 80}px`, top: '50%', right: '-5%', transform: 'translateY(-50%)' }} />
              ))}
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 px-10 py-10">
              <div>
                <p className="text-[#FF6B35] text-xs font-bold uppercase tracking-widest mb-2">Oferta Limitada</p>
                <h2 className="text-3xl font-black text-white leading-snug">
                  Promoções Exclusivas<br />Para Clientes Premium!
                </h2>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                <div className="relative w-32 h-32 hidden md:block">
                  <Image src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=200&fit=crop"
                    alt="Promo" fill className="object-cover rounded-2xl" />
                </div>
                <Link href="/products"
                  className="bg-white text-[#111111] px-8 py-3.5 rounded-full font-black text-sm hover:bg-[#FF6B35] hover:text-white transition-colors duration-300 whitespace-nowrap">
                  Ver Promoções
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BEST SELLING ─────────────────────────────────────── */}
      {bestSellers.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Top Picks</p>
                <h2 className="text-3xl font-black text-[#111111]">Mais Vendidos</h2>
              </div>
              <Link href="/products?bestSeller=true"
                className="inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-6 py-3 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
                Ver Mais <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {bestSellers.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── VALUE PROPS ──────────────────────────────────────── */}
      <section className="py-16 bg-[#F5F0E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🚀', title: 'Entrega Rápida', desc: 'Express em Luanda em 24–48h' },
              { icon: '🔒', title: 'Compra Segura', desc: 'Pagamento 100% protegido' },
              { icon: '✅', title: 'Qualidade Garantida', desc: 'Produtos autênticos e certificados' },
              { icon: '↩️', title: 'Devoluções Fáceis', desc: 'Devolução simples em 15 dias' },
            ].map(v => (
              <div key={v.title} className="bg-white rounded-2xl p-6 flex gap-4 items-start shadow-sm">
                <span className="text-3xl">{v.icon}</span>
                <div>
                  <h4 className="font-black text-[#111111] text-sm mb-1">{v.title}</h4>
                  <p className="text-gray-500 text-xs leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED ─────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Selecção</p>
                <h2 className="text-3xl font-black text-[#111111]">Em Destaque</h2>
              </div>
              <Link href="/products?featured=true"
                className="inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-6 py-3 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
                Ver Mais <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {featured.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── NEWSLETTER ───────────────────────────────────────── */}
      <NewsletterSection />

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <TestimonialsSection />

      {/* ── BLOG ─────────────────────────────────────────────── */}
      <section className="py-20 bg-[#F5F0E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Blog</p>
              <h2 className="text-3xl font-black text-[#111111]">Artigos &amp; Novidades</h2>
            </div>
            <Link href="/blog"
              className="hidden sm:inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-6 py-3 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
              Ver Todos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.map(post => (
              <article key={post.title} className="group bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-4 left-4 bg-[#111111] text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    {post.category}
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-xs text-gray-400 mb-2">{post.date}</p>
                  <h3 className="font-black text-[#111111] text-lg mb-2 leading-snug">{post.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-5 line-clamp-2">{post.excerpt}</p>
                  <button className="inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-[#FF6B35] transition-colors duration-300">
                    Ler Mais <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
