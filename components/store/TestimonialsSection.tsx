const testimonials = [
  {
    name: 'João Muteka',
    role: 'Engenheiro de Software',
    text: 'Comprei o relógio e a qualidade superou todas as minhas expectativas. Entrega rápida e atendimento excelente. Vale cada kwanza!',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
    featured: false,
  },
  {
    name: 'Ana Rodrigues',
    role: 'Designer & Empreendedora',
    text: 'Super fácil de comprar e os preços são justos para a qualidade que se recebe. Adoro a RICO Store! A experiência foi perfeita do início ao fim.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face',
    featured: true,
  },
  {
    name: 'Carlos Neto',
    role: 'Empresário & Lifestyle',
    text: 'Os produtos chegaram em perfeito estado, embalagem impecável. Já comprei 3 vezes e nunca fiquei desapontado. RICO é confiança total!',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face',
    featured: false,
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-2">Testemunhos</p>
          <h2 className="text-3xl font-black text-[#111111]">O Que Dizem os Nossos Clientes</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {testimonials.map(t => (
            <div
              key={t.name}
              className={`rounded-3xl p-8 transition-all duration-300 ${
                t.featured
                  ? 'bg-[#111111] text-white shadow-2xl md:scale-105'
                  : 'bg-[#F5F0E8] text-gray-900'
              }`}
            >
              {/* Stars */}
              <div className="flex gap-1 mb-5">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className={`w-4 h-4 fill-current ${t.featured ? 'text-[#FF6B35]' : 'text-yellow-400'}`} viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
              </div>
              <p className={`text-sm leading-relaxed mb-7 ${t.featured ? 'text-gray-300' : 'text-gray-600'}`}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className={`font-black text-sm ${t.featured ? 'text-white' : 'text-[#111111]'}`}>{t.name}</p>
                  <p className={`text-xs ${t.featured ? 'text-gray-400' : 'text-gray-500'}`}>{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
