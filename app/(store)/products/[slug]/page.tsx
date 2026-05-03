export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronRight, Shield, Truck, RotateCcw, Star, Tag, CreditCard, Clock, Info, Zap } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/store/ProductCard'
import ProductActions from './ProductActions'
import ProductGallery from './ProductGallery'
import MetaPixelTracker from '@/components/store/MetaPixelTracker'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data: product } = await supabase.from('Product').select('*').eq('slug', params.slug).single()
  if (!product) return {}
  return {
    title: `${product.metaTitle || product.name} | RICO Store`,
    description: product.metaDesc || product.shortDesc,
  }
}

export default async function ProductPage({ params }: Props) {
  const { data: product } = await supabase.from('Product').select('*').eq('slug', params.slug).single()
  if (!product || !product.isActive) notFound()

  const { data: related } = await supabase
    .from('Product')
    .select('*')
    .eq('category', product.category)
    .eq('isActive', true)
    .neq('id', product.id)
    .limit(4)

  const { data: orderBump } = await supabase
    .from('Product')
    .select('*')
    .eq('isActive', true)
    .neq('id', product.id)
    .limit(3)

  const discount = product.salePrice ? Math.round((1 - product.salePrice / product.price) * 100) : null
  const activePrice = product.salePrice ?? product.price

  // Build gallery: mainImage + any extra images
  const allImages: string[] = [product.mainImage, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      {/* Meta Pixel — só injecto se o produto tiver pixelId */}
      {product.metaPixelId && (
        <MetaPixelTracker
          pixelId={product.metaPixelId}
          productId={product.id}
          productName={product.name}
          price={product.price}
          salePrice={product.salePrice}
          category={product.category}
        />
      )}

      {/* ── BREADCRUMB ───────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400">
            <Link href="/" className="hover:text-[#111111] transition-colors">Início</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/products" className="hover:text-[#111111] transition-colors">Produtos</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#111111] font-semibold">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* ── MAIN PRODUCT GRID ────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">

          {/* Left — Gallery */}
          <ProductGallery images={allImages} name={product.name} discount={discount} />

          {/* Right — Details */}
          <div>
            {/* Category + badges */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-black text-[#C9A96E] uppercase tracking-widest">{product.category}</span>
              {product.isBestSeller && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  ⭐ Mais Vendido
                </span>
              )}
              {product.isFeatured && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-orange-50 text-[#FF6B35] border border-orange-200 px-2.5 py-0.5 rounded-full">
                  🔥 Destaque
                </span>
              )}
            </div>

            {/* Name */}
            <h1 className="text-3xl sm:text-4xl font-black text-[#111111] leading-tight mb-4">{product.name}</h1>

            {/* Rating row */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs text-gray-400 font-medium">(24 avaliações)</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span className="text-xs text-green-600 font-bold">Em Stock</span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3 mb-5 pb-5 border-b border-gray-100">
              {product.salePrice ? (
                <>
                  <span className="text-4xl font-black text-[#111111]">{product.salePrice.toLocaleString('pt-AO')} Kz</span>
                  <span className="text-xl text-gray-300 line-through pb-1">{product.price.toLocaleString('pt-AO')} Kz</span>
                  <span className="ml-1 bg-[#FF6B35] text-white text-xs font-black px-2.5 py-1 rounded-full">-{discount}%</span>
                </>
              ) : (
                <span className="text-4xl font-black text-[#111111]">{product.price.toLocaleString('pt-AO')} Kz</span>
              )}
            </div>

            {/* Short description */}
            {product.shortDesc && (
              <p className="text-gray-500 text-sm leading-relaxed mb-6">{product.shortDesc}</p>
            )}

            {/* Actions */}
            <ProductActions product={{ id: product.id, name: product.name, slug: product.slug, price: product.price, salePrice: product.salePrice, mainImage: product.mainImage, category: product.category, freeShipping: product.freeShipping ?? false, variants: Array.isArray(product.variants) ? product.variants : [] }} />

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 mt-7 pt-7 border-t border-gray-100">
              {[
                { icon: Shield, label: 'Garantia de Qualidade', desc: 'Produtos autênticos e certificados' },
                { icon: Truck, label: 'Entrega Express', desc: 'Luanda em 24–48h úteis' },
                { icon: RotateCcw, label: 'Devoluções Fáceis', desc: 'Até 15 dias após a compra' },
                { icon: CreditCard, label: 'Pagamento Seguro', desc: 'Multicaixa, TPA e transferência' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F0E8] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#C9A96E]" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#111111]">{label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── ORDER BUMP ───────────────────────────────────────── */}
        {orderBump && orderBump.length > 0 && (
          <div className="mb-10 bg-white rounded-3xl border-2 border-dashed border-[#FF6B35]/30 p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-full bg-[#FF6B35] flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-black text-[#111111] text-sm">Clientes que viram este produto também compraram</p>
                <p className="text-xs text-gray-400">Adicione ao seu pedido com desconto especial</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {orderBump.map((bump: any) => (
                <Link key={bump.id} href={`/products/${bump.slug}`}
                  className="group flex items-center gap-4 bg-[#F8F8F6] rounded-2xl p-3 hover:bg-[#F5F0E8] transition-colors">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F5F0E8]">
                    {bump.mainImage && <Image src={bump.mainImage} alt={bump.name} fill className="object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-[#111111] line-clamp-2 mb-1">{bump.name}</p>
                    <p className="text-xs font-black text-[#FF6B35]">{(bump.salePrice ?? bump.price).toLocaleString('pt-AO')} Kz</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── DETAILS TABS ─────────────────────────────────────── */}
        <div className="bg-white rounded-3xl overflow-hidden mb-10">
          {/* Tab headers (static — rendered as sections) */}
          <div className="border-b border-gray-100 flex overflow-x-auto">
            {['Descrição', 'Pagamento', 'Entrega & Taxas', 'Política de Devolução'].map((tab, i) => (
              <div key={tab} className={`px-7 py-4 text-sm font-black whitespace-nowrap border-b-2 ${
                i === 0 ? 'border-[#111111] text-[#111111]' : 'border-transparent text-gray-400'
              }`}>{tab}</div>
            ))}
          </div>

          <div className="p-5 sm:p-8 space-y-10 sm:space-y-12">

            {/* Description */}
            <section id="descricao">
              <h3 className="text-lg font-black text-[#111111] mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-[#C9A96E]" /> Sobre este produto
              </h3>
              <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed">
                {product.fullDesc ? (
                  <p className="whitespace-pre-line">{product.fullDesc}</p>
                ) : (
                  <p className="text-gray-400 italic">Descrição detalhada em breve.</p>
                )}
              </div>

              {/* Specs list */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Categoria', value: product.category },
                  { label: 'Disponibilidade', value: 'Em Stock' },
                  { label: 'Condição', value: 'Novo' },
                  { label: 'Garantia', value: '12 meses' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between py-3 border-b border-gray-50">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{s.label}</span>
                    <span className="text-xs font-black text-[#111111]">{s.value}</span>
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-gray-100" />

            {/* Payment */}
            <section id="pagamento">
              <h3 className="text-lg font-black text-[#111111] mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C9A96E]" /> Modalidades de Pagamento
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: '🏧',
                    title: 'Multicaixa / TPA',
                    desc: 'Pagamento presencial no acto da entrega com cartão de débito ou crédito.',
                  },
                  {
                    icon: '🏦',
                    title: 'Transferência Bancária',
                    desc: 'Transferência para a nossa conta BAI/BFA antes do envio. IBAN disponível após pedido.',
                  },
                  {
                    icon: '💵',
                    title: 'Dinheiro na Entrega',
                    desc: 'Pagamento em numerário no acto da entrega. Disponível apenas em Luanda.',
                  },
                ].map(m => (
                  <div key={m.title} className="bg-[#F8F8F6] rounded-2xl p-5">
                    <span className="text-2xl mb-3 block">{m.icon}</span>
                    <h4 className="font-black text-[#111111] text-sm mb-2">{m.title}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-gray-100" />

            {/* Delivery & Fees */}
            <section id="entrega">
              <h3 className="text-lg font-black text-[#111111] mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C9A96E]" /> Entrega &amp; Taxas Adicionais
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-black text-[#111111] text-sm mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" /> Prazos de Entrega
                  </h4>
                  <div className="space-y-3">
                    {[
                      { zone: 'Luanda Centro', time: '24 horas úteis', fee: 'Grátis acima de 50.000 Kz' },
                      { zone: 'Luanda Periférica', time: '24–48 horas úteis', fee: '2.500 Kz' },
                      { zone: 'Outras Províncias', time: '3–5 dias úteis', fee: 'A partir de 5.000 Kz' },
                    ].map(z => (
                      <div key={z.zone} className="flex items-start justify-between py-3 border-b border-gray-50 gap-4">
                        <div>
                          <p className="text-xs font-black text-[#111111]">{z.zone}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{z.time}</p>
                        </div>
                        <span className="text-xs font-bold text-[#FF6B35] whitespace-nowrap shrink-0">{z.fee}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-black text-[#111111] text-sm mb-4 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-400" /> Taxas &amp; Observações
                  </h4>
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 space-y-2.5">
                    {[
                      'Taxa de montagem ou instalação disponível mediante orçamento.',
                      'Para encomendas acima de 100.000 Kz, a entrega em Luanda é gratuita.',
                      'Produtos volumosos ou frágeis podem ter taxa adicional de embalagem.',
                      'Não incluímos direitos alfandegários para províncias remotas.',
                    ].map((note, i) => (
                      <p key={i} className="text-xs text-amber-700 flex gap-2 leading-relaxed">
                        <span className="shrink-0 mt-0.5 w-4 h-4 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center text-[10px] font-black">{i + 1}</span>
                        {note}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-gray-100" />

            {/* Returns */}
            <section id="devolucoes">
              <h3 className="text-lg font-black text-[#111111] mb-4 flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-[#C9A96E]" /> Política de Devolução
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
                  <h4 className="font-black text-green-800 text-sm mb-2">✅ Aceite para devolução</h4>
                  <ul className="space-y-1.5">
                    {[
                      'Produto com defeito de fabrico',
                      'Item diferente do descrito',
                      'Embalagem danificada na entrega',
                      'Produto não funcional ao desembalar',
                    ].map(i => <li key={i} className="text-xs text-green-700 flex gap-1.5"><span>•</span>{i}</li>)}
                  </ul>
                </div>
                <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
                  <h4 className="font-black text-red-800 text-sm mb-2">❌ Não aceite</h4>
                  <ul className="space-y-1.5">
                    {[
                      'Produto já utilizado ou com sinais de uso',
                      'Dano causado pelo cliente',
                      'Devolução após 15 dias da entrega',
                      'Produto sem embalagem original',
                    ].map(i => <li key={i} className="text-xs text-red-700 flex gap-1.5"><span>•</span>{i}</li>)}
                  </ul>
                </div>
              </div>
              <p className="mt-4 text-xs text-gray-400">
                Para iniciar uma devolução, contacte-nos via WhatsApp ou email em até 15 dias após receber o produto.
              </p>
            </section>
          </div>
        </div>

        {/* ── RELATED PRODUCTS ─────────────────────────────────── */}
        {related && related.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-7">
              <div>
                <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-1">Mais da mesma categoria</p>
                <h2 className="text-2xl font-black text-[#111111]">Produtos Relacionados</h2>
              </div>
              <Link href={`/products?category=${encodeURIComponent(product.category)}`}
                className="hidden sm:inline-flex items-center gap-2 border-2 border-[#111111] text-[#111111] px-5 py-2.5 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors duration-300">
                Ver Todos
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
