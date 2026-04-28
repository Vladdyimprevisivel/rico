'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { clsx } from 'clsx'

const faqs = [
  { q: 'Como funciona a entrega?', a: 'Realizamos entregas em Luanda e arredores. Após confirmação do pedido, entramos em contato para agendar a entrega no prazo de 2 a 5 dias úteis.' },
  { q: 'Quais formas de pagamento são aceites?', a: 'Aceitamos transferência bancária, pagamento em numerário na entrega e por Multicaixa Express. Todos os pagamentos são processados com segurança.' },
  { q: 'Qual é a política de devolução?', a: 'Aceitamos devoluções em até 7 dias após a entrega, desde que o produto esteja em perfeitas condições, na embalagem original e sem sinais de uso.' },
  { q: 'Os produtos têm garantia?', a: 'Sim! Todos os produtos RICO têm garantia de 1 ano contra defeitos de fabricação. Em caso de problema, entre em contato connosco imediatamente.' },
  { q: 'É possível trocar um produto?', a: 'Sim, realizamos trocas em até 7 dias mediante análise. O produto deve estar sem uso, na embalagem original. Cubra os custos de envio ou traga à nossa loja.' },
  { q: 'Vocês fazem parcelamento?', a: 'Sim, oferecemos parcelamento em até 3x sem juros para compras acima de 15.000 Kz mediante acordo prévio.' },
  { q: 'Qual o prazo para processar meu pedido?', a: 'Após confirmação do pagamento, processamos o pedido em até 24 horas úteis. Você será notificado por email ou WhatsApp com os detalhes.' },
  { q: 'Como posso falar com o suporte?', a: 'Estamos disponíveis via WhatsApp (+244 923 456 789), email (contato@rico.ao) ou pelo formulário de contato do site, de segunda a sexta, das 8h às 18h.' },
]

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1A1A2E] py-12 text-center">
        <h1 className="text-4xl font-black text-white">Perguntas Frequentes</h1>
        <p className="text-gray-400 mt-2">Encontre respostas para as dúvidas mais comuns</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left"
              >
                <span className="font-semibold text-gray-900">{faq.q}</span>
                <ChevronDown className={clsx(
                  'w-5 h-5 text-[#FF6B35] shrink-0 transition-transform duration-200',
                  open === i && 'rotate-180'
                )} />
              </button>
              <div className={clsx(
                'overflow-hidden transition-all duration-300',
                open === i ? 'max-h-40' : 'max-h-0'
              )}>
                <p className="px-6 pb-5 text-gray-600 text-sm leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
