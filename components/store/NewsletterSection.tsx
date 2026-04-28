'use client'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export default function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    toast('Inscrição realizada com sucesso!', 'success')
    setEmail('')
    setLoading(false)
  }

  return (
    <section className="bg-[#1A1A2E] py-16 relative overflow-hidden">
      <div className="absolute right-0 top-0 w-64 h-64 opacity-5">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 10L190 55V145L100 190L10 145V55L100 10Z" stroke="white" strokeWidth="2"/>
          <path d="M100 40L160 72V136L100 168L40 136V72L100 40Z" stroke="white" strokeWidth="2"/>
        </svg>
      </div>
      <div className="max-w-2xl mx-auto px-4 text-center relative">
        <h2 className="text-3xl font-bold text-white mb-2">Fique por dentro das novidades</h2>
        <p className="text-gray-400 mb-8">Inscreva-se e receba ofertas exclusivas, lançamentos e dicas de tecnologia.</p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Seu melhor email"
            className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]"
          />
          <Button type="submit" loading={loading}>Inscrever</Button>
        </form>
      </div>
    </section>
  )
}
