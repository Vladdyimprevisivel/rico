'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, MessageCircle } from 'lucide-react'
import { clsx } from 'clsx'
import { RICO, WA_MSG } from '@/lib/constants'

const faqs = [
  {
    category: 'Entregas',
    items: [
      {
        q: 'Como funciona a entrega?',
        a: `Realizamos entregas em Luanda e arredores. Após confirmação do pedido, entramos em contacto para agendar a entrega.\n\n• Luanda Centro: 24h úteis\n• Luanda Periférica: 24–48h úteis\n• Outras províncias: 3–5 dias úteis\n\nHorário de entregas: ${RICO.hours.delivery}`,
      },
      {
        q: 'As entregas têm algum custo?',
        a: 'Entrega grátis em Luanda para pedidos acima de 50.000 Kz. Abaixo desse valor, a taxa é de 2.500 Kz para Luanda Centro e 5.000 Kz para zonas periféricas.',
      },
      {
        q: 'Entregam aos fins de semana?',
        a: 'Sim! Realizamos entregas de segunda a sábado, das 8h às 17h. Não realizamos entregas ao domingo e feriados.',
      },
    ],
  },
  {
    category: 'Pagamentos',
    items: [
      {
        q: 'Quais formas de pagamento são aceites?',
        a: 'Aceitamos:\n• Dinheiro na entrega (numerário)\n• Multicaixa / TPA (cartão na entrega)\n• Transferência bancária (BAI / BFA)\n\nTodos os pagamentos são processados com segurança.',
      },
      {
        q: 'Vocês fazem parcelamento?',
        a: 'Sim, oferecemos parcelamento em até 3× sem juros para pedidos acima de 50.000 Kz, mediante acordo prévio. Entre em contacto via WhatsApp para mais informações.',
      },
    ],
  },
  {
    category: 'Devoluções & Garantia',
    items: [
      {
        q: 'Qual é a política de devolução?',
        a: 'Aceitamos devoluções em até 15 dias após a entrega, desde que o produto esteja em perfeitas condições, na embalagem original e sem sinais de uso.',
      },
      {
        q: 'Os produtos têm garantia?',
        a: 'Sim! Todos os produtos RICO têm garantia de 12 meses contra defeitos de fabrico. Em caso de problema, contacte-nos imediatamente via WhatsApp ou email.',
      },
      {
        q: 'Como faço para devolver um produto?',
        a: `Entre em contacto connosco via WhatsApp (${RICO.contact.phone}) ou email (${RICO.contact.email}) com o número do pedido e o motivo da devolução. Nossa equipa irá orientá-lo no processo.`,
      },
    ],
  },
  {
    category: 'Pedidos & Conta',
    items: [
      {
        q: 'Como posso acompanhar o meu pedido?',
        a: 'Após a confirmação do pedido, a nossa equipa entra em contacto via WhatsApp com as actualizações. Pode também aceder ao seu painel de cliente em /conta para ver o estado do pedido.',
      },
      {
        q: 'Qual o prazo para processar o pedido?',
        a: 'Após a confirmação do pagamento, processamos o pedido em até 24 horas úteis. Será notificado por WhatsApp ou email.',
      },
      {
        q: 'Como posso falar com o suporte?',
        a: `Estamos disponíveis por:\n• WhatsApp: ${RICO.contact.phone}\n• Email: ${RICO.contact.email}\n\nHorário: ${RICO.hours.support}`,
      },
    ],
  },
]

function FaqItem({ q, a, isOpen, onToggle }: { q: string; a: string; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${isOpen ? 'border-[#111111] shadow-sm' : 'border-gray-100 hover:border-gray-200'}`}>
      <button onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left gap-3">
        <span className="font-bold text-[#111111] text-sm leading-snug">{q}</span>
        <ChevronDown className={clsx(
          'w-4 h-4 text-[#FF6B35] shrink-0 transition-transform duration-300',
          isOpen && 'rotate-180'
        )} />
      </button>
      <div className={clsx(
        'overflow-hidden transition-all duration-300',
        isOpen ? 'max-h-96' : 'max-h-0'
      )}>
        <p className="px-5 pb-5 text-gray-500 text-sm leading-relaxed whitespace-pre-line">{a}</p>
      </div>
    </div>
  )
}

export default function FAQPage() {
  const [open, setOpen] = useState<string | null>('0-0')
  const toggle = (key: string) => setOpen(o => o === key ? null : key)

  return (
    <div className="min-h-screen bg-[#F8F8F6]">

      {/* Hero */}
      <div className="bg-[#111111] py-12 sm:py-16 text-center">
        <p className="text-xs font-bold text-[#FF6B35] uppercase tracking-widest mb-3">Ajuda</p>
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">Perguntas Frequentes</h1>
        <p className="text-gray-400 text-sm max-w-xs mx-auto">Encontre resposta para as dúvidas mais comuns sobre a RICO Store</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">

        {faqs.map((group, gi) => (
          <div key={group.category}>
            <h2 className="font-black text-[#111111] text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#FF6B35] text-white text-[10px] flex items-center justify-center">{gi + 1}</span>
              {group.category}
            </h2>
            <div className="space-y-2">
              {group.items.map((item, ii) => {
                const key = `${gi}-${ii}`
                return (
                  <FaqItem key={key} q={item.q} a={item.a}
                    isOpen={open === key} onToggle={() => toggle(key)} />
                )
              })}
            </div>
          </div>
        ))}

        {/* Still need help */}
        <div className="bg-[#111111] rounded-3xl p-8 text-center">
          <h3 className="font-black text-white text-xl mb-2">Não encontrou a sua resposta?</h3>
          <p className="text-gray-400 text-sm mb-6">A nossa equipa está disponível para ajudar directamente</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={WA_MSG('Olá! Tenho uma dúvida sobre a RICO Store.')} target="_blank"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-7 py-3.5 rounded-full font-black text-sm hover:bg-[#1db954] transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <Link href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-gray-700 text-white px-7 py-3.5 rounded-full font-bold text-sm hover:border-white transition-colors">
              Formulário de Contacto
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
