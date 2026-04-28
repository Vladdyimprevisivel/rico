import Link from 'next/link'
import { Facebook, Instagram, Linkedin, Phone, MapPin, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#1A1A2E] text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <span className="text-2xl font-black text-[#FF6B35]">RICO</span>
            <p className="mt-3 text-sm leading-relaxed">
              A sua loja de eletrônicos e tecnologia em Angola. Qualidade, inovação e atendimento diferenciado.
            </p>
            <div className="flex items-center gap-4 mt-5">
              <a href="#" className="hover:text-[#FF6B35] transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-[#FF6B35] transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-[#FF6B35] transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm">
              {[['/', 'Home'], ['/products', 'Produtos'], ['/about', 'Sobre Nós'], ['/contact', 'Contato'], ['/faq', 'FAQ']].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-[#FF6B35] transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Informações</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-[#FF6B35] shrink-0" />
                <span>Luanda, Angola — Rua da Tecnologia, 123</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FF6B35] shrink-0" />
                <span>+244 923 456 789</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FF6B35] shrink-0" />
                <span>contato@rico.ao</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} RICO Store. Todos os direitos reservados.
      </div>
    </footer>
  )
}
