import Image from 'next/image'
import { Shield, Leaf, Star, Zap, Users } from 'lucide-react'
import CounterSection from '@/components/store/CounterSection'
import NewsletterSection from '@/components/store/NewsletterSection'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Sobre Nós' }

const offerings = [
  { icon: Shield, title: 'Design Premium', desc: 'Produtos com design moderno e materiais de alta qualidade.' },
  { icon: Leaf, title: 'Sustentabilidade', desc: 'Comprometidos com práticas responsáveis e embalagens sustentáveis.' },
  { icon: Star, title: 'Qualidade Garantida', desc: 'Todos os produtos passam por rigoroso controle de qualidade.' },
  { icon: Zap, title: 'Inovação', desc: 'Sempre à frente com os gadgets e tecnologias mais recentes.' },
  { icon: Users, title: 'Nossa Equipa', desc: 'Time apaixonado por tecnologia e atendimento ao cliente.' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <div className="bg-[#1A1A2E] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black text-white">Sobre a RICO</h1>
          <p className="text-gray-400 mt-3 text-lg max-w-xl mx-auto">
            Somos a sua loja de confiança para eletrônicos e tecnologia em Angola
          </p>
        </div>
      </div>

      <CounterSection />

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-80 rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700&h=500&fit=crop"
                alt="RICO Store"
                fill className="object-cover" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Nossa História</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                A RICO nasceu com a missão de democratizar o acesso à tecnologia de qualidade em Angola. Fundada por entusiastas de tecnologia, nossa loja oferece os melhores eletrônicos do mercado com atendimento personalizado e preços justos.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Acreditamos que a tecnologia deve ser acessível a todos, por isso trabalhamos incansavelmente para trazer os produtos mais inovadores com o melhor custo-benefício para os nossos clientes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">O que Oferecemos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {offerings.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-5 rounded-xl border border-gray-100 hover:border-[#FF6B35] transition-colors group">
                <div className="w-12 h-12 bg-[#FF6B35]/10 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-[#FF6B35] transition-colors">
                  <Icon className="w-6 h-6 text-[#FF6B35] group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <NewsletterSection />
    </div>
  )
}
