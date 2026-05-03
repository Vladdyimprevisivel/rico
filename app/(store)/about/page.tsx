import Image from 'next/image'
import Link from 'next/link'
import { Shield, Star, Zap, Users, Heart, ArrowRight } from 'lucide-react'
import NewsletterSection from '@/components/store/NewsletterSection'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sobre Nós | RICO Store',
  description: 'Conheça a RICO Store — a sua loja premium em Angola para produtos de estilo de vida elevado.',
}

const values = [
  { icon: Shield, title: 'Qualidade Garantida',  desc: 'Todos os produtos passam por controlo rigoroso de qualidade antes de chegar ao cliente.' },
  { icon: Star,   title: 'Experiência Premium',  desc: 'Atendimento personalizado e embalagens cuidadas para uma experiência de compra de luxo.' },
  { icon: Zap,    title: 'Entrega Rápida',        desc: 'Express em Luanda. Porque o seu tempo é valioso e a espera não deve ser parte da equação.' },
  { icon: Users,  title: 'Equipa Dedicada',       desc: 'Uma equipa apaixonada que trabalha todos os dias para superar as suas expectativas.' },
  { icon: Heart,  title: 'Feito em Angola',       desc: 'Orgulhosamente angolanos, construindo o futuro do comércio digital no país.' },
]

const stats = [
  { num: '500+',  label: 'Produtos' },
  { num: '1.2K+', label: 'Clientes' },
  { num: '4.9★',  label: 'Avaliação' },
  { num: '2+',    label: 'Anos' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <div className="bg-[#111111] pt-12 pb-0 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-end">
            <div className="pb-12 lg:pb-16">
              <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-4">Sobre nós</p>
              <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight mb-5">
                A loja que<br />Angola merecia
              </h1>
              <p className="text-gray-400 leading-relaxed max-w-md text-sm sm:text-base">
                A RICO nasceu para trazer produtos premium com o serviço que os clientes angolanos merecem — qualidade, rapidez e uma experiência de compra verdadeiramente diferente.
              </p>
            </div>
            <div className="relative h-56 sm:h-72 lg:h-80 rounded-t-3xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=700&h=500&fit=crop"
                alt="RICO Store team" fill className="object-cover" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-[#F5F0E8] py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {stats.map(s => (
              <div key={s.label}>
                <div className="text-3xl font-black text-[#111111]">{s.num}</div>
                <div className="text-xs text-gray-500 mt-0.5 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Story */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden bg-[#F5F0E8]">
              <Image
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&h=600&fit=crop"
                alt="RICO products" fill className="object-cover" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">A Nossa História</p>
              <h2 className="text-3xl sm:text-4xl font-black text-[#111111] leading-tight mb-5">
                Nascemos da<br />paixão pelo detalhe
              </h2>
              <div className="space-y-4 text-gray-500 text-sm sm:text-base leading-relaxed">
                <p>
                  A RICO Store nasceu em Luanda com uma missão clara: oferecer produtos de qualidade premium a clientes que não aceitam menos do que o melhor.
                </p>
                <p>
                  Cada produto que entra no nosso catálogo é cuidadosamente seleccionado. Não vendemos quantidade — vendemos experiência. Desde a embalagem até à entrega, cada detalhe é pensado para surpreender.
                </p>
                <p>
                  Hoje, com centenas de clientes satisfeitos em Luanda e outras províncias, continuamos a crescer com o mesmo espírito do primeiro dia: o cliente primeiro, sempre.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-20 bg-[#F8F8F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Os Nossos Valores</p>
            <h2 className="text-3xl sm:text-4xl font-black text-[#111111]">O que nos distingue</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all group text-center sm:text-left">
                <div className="w-11 h-11 rounded-xl bg-[#F5F0E8] flex items-center justify-center mb-4 group-hover:bg-[#111111] transition-colors mx-auto sm:mx-0">
                  <Icon className="w-5 h-5 text-[#C9A96E] group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-black text-[#111111] text-sm mb-2">{title}</h3>
                <p className="text-gray-400 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-[#111111] mb-4">Pronto para experienciar<br />o melhor?</h2>
          <p className="text-gray-400 text-sm mb-8">Explore o nosso catálogo e descubra produtos seleccionados para o seu estilo de vida</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#111111] text-white px-8 py-4 rounded-full font-black text-sm hover:bg-[#FF6B35] transition-colors">
              Ver Produtos <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-[#111111] text-[#111111] px-8 py-4 rounded-full font-bold text-sm hover:bg-[#111111] hover:text-white transition-colors">
              Falar Connosco
            </Link>
          </div>
        </div>
      </section>

      <NewsletterSection />
    </div>
  )
}
