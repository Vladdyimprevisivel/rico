'use client'
import { useState } from 'react'
import Image from 'next/image'
import { useToast } from '@/components/ui/Toast'
import { ArrowRight } from 'lucide-react'

export default function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 700))
    toast('Inscrito com sucesso! Fique atento às novidades.', 'success')
    setEmail('')
    setLoading(false)
  }

  return (
    <section className="bg-white py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F5F0E8] rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 items-center">
            {/* Text */}
            <div className="px-10 py-14 lg:py-16">
              <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Newsletter</p>
              <h2 className="text-3xl lg:text-4xl font-black text-[#111111] leading-tight mb-4">
                Subscreva e Receba<br />Ofertas Exclusivas
              </h2>
              <p className="text-gray-500 mb-8 text-sm leading-relaxed max-w-sm">
                Receba em primeira mão as melhores ofertas, lançamentos exclusivos e dicas de lifestyle premium directamente no seu email.
              </p>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="O seu melhor email"
                  className="flex-1 px-5 py-3.5 rounded-full border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#111111] focus:border-transparent"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#111111] text-white px-7 py-3.5 rounded-full text-sm font-black hover:bg-[#FF6B35] transition-colors duration-300 disabled:opacity-60 whitespace-nowrap inline-flex items-center gap-2">
                  {loading ? 'A enviar...' : <><span>Subscrever</span><ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            </div>

            {/* Image */}
            <div className="relative h-64 lg:h-full min-h-[300px] bg-[#111111] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                {[...Array(20)].map((_, i) => (
                  <div key={i} className="absolute w-32 h-32 border border-white/20 rounded-full"
                    style={{ left: `${(i % 5) * 25}%`, top: `${Math.floor(i / 5) * 25}%` }} />
                ))}
              </div>
              <Image
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=400&fit=crop"
                alt="Produto RICO"
                width={300}
                height={280}
                className="object-contain relative z-10 drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
