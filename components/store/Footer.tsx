import Link from 'next/link'
import { Facebook, Instagram, Linkedin, Twitter, Phone, MapPin, Mail, Clock, ArrowRight } from 'lucide-react'
import { RICO } from '@/lib/constants'

const navLinks = [
  { href: '/',         label: 'Home' },
  { href: '/products', label: 'Produtos' },
  { href: '/about',    label: 'Sobre Nós' },
  { href: '/contact',  label: 'Contacto' },
  { href: '/blog',     label: 'Blog' },
  { href: '/faq',      label: 'FAQ' },
]

const categoryLinks = [
  { href: '/products',               label: 'Todos os Produtos' },
  { href: '/products?category=Moda', label: 'Moda & Estilo' },
  { href: '/products?category=Casa', label: 'Casa & Deco' },
  { href: '/products?category=Beleza', label: 'Beleza & Cuidado' },
  { href: '/products?category=Lifestyle', label: 'Lifestyle' },
]

const socialLinks = [
  { Icon: Facebook,  href: RICO.social.facebook  },
  { Icon: Instagram, href: RICO.social.instagram },
  { Icon: Twitter,   href: RICO.social.twitter   },
  { Icon: Linkedin,  href: RICO.social.linkedin  },
]

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl font-black text-white">RICO</span>
              <span className="text-[10px] text-[#FF6B35] font-black uppercase tracking-[0.2em] border border-[#FF6B35] px-1.5 py-0.5 rounded-full">
                STORE
              </span>
            </div>
            <p className="text-sm leading-relaxed mb-5 max-w-xs">
              {RICO.description}
            </p>
            <div className="flex items-center gap-2 mb-6">
              {socialLinks.map(({ Icon, href }, i) => (
                <a key={i} href={href} target="_blank"
                  className="w-9 h-9 rounded-full border border-gray-700 flex items-center justify-center hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors duration-300">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest">Navegação</h4>
            <ul className="space-y-2.5">
              {navLinks.map(l => (
                <li key={l.href}>
                  <Link href={l.href}
                    className="text-sm hover:text-white transition-colors inline-flex items-center gap-1.5 group">
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#FF6B35]" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest">Categorias</h4>
            <ul className="space-y-2.5">
              {categoryLinks.map(l => (
                <li key={l.href}>
                  <Link href={l.href}
                    className="text-sm hover:text-white transition-colors inline-flex items-center gap-1.5 group">
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#FF6B35]" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest">Contacto</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm">
                <Phone className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <div>
                  <a href={`tel:${RICO.contact.phonePlain}`} className="hover:text-white transition-colors">
                    {RICO.contact.phone}
                  </a>
                  <p className="text-xs text-gray-600 mt-0.5">WhatsApp disponível</p>
                </div>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <div>
                  <span>{RICO.contact.address}</span>
                  <p className="text-xs text-gray-600 mt-0.5">{RICO.contact.city}</p>
                </div>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <Mail className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <a href={`mailto:${RICO.contact.email}`} className="hover:text-white transition-colors break-all">
                  {RICO.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <Clock className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <div>
                  <p>{RICO.hours.delivery}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{RICO.hours.store}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
          <span>© {new Date().getFullYear()} RICO Store. Todos os direitos reservados.</span>
          <span>Feito com ❤️ em Angola</span>
        </div>
      </div>
    </footer>
  )
}
