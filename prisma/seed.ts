import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabase = createClient(
  'https://qtcpntzygpssyafpgqqg.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0Y3BudHp5Z3Bzc3lhZnBncXFnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzQxMzAwNSwiZXhwIjoyMDkyOTg5MDA1fQ.vs2BC5ZmXrtPWXrbD1Y0ON46yLYUTpdspuYfDDTkPMM',
  { auth: { persistSession: false } }
)

async function main() {
  const now = new Date().toISOString()

  // Admin user
  const hashedPassword = await bcrypt.hash('rico@2024', 10)
  const { error: userErr } = await supabase.from('User').upsert(
    [{ email: 'admin@rico.com', password: hashedPassword, name: 'Admin RICO', createdAt: now }],
    { onConflict: 'email' }
  )
  if (userErr) console.error('User error:', userErr.message)
  else console.log('✅ Admin criado')

  // Products
  const products = [
    { name: 'Wireless Earphones Pro', slug: 'wireless-earphones-pro', category: 'Áudio', price: 149, salePrice: 119, shortDesc: 'Fones de ouvido sem fio com cancelamento de ruído e 24h de bateria.', fullDesc: 'Os Wireless Earphones Pro oferecem qualidade de som excepcional com tecnologia de cancelamento de ruído ativo. Bateria de 24 horas com estojo de carregamento incluído. Conectividade Bluetooth 5.2, resistência à água IPX4 e microfone integrado para chamadas cristalinas.', mainImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', isBestSeller: true, isFeatured: true, isActive: true, images: [] },
    { name: 'Premium Headphone', slug: 'premium-headphone', category: 'Áudio', price: 299, salePrice: null, shortDesc: 'Headphone over-ear com som Hi-Fi e almofadas de couro premium.', fullDesc: 'O Premium Headphone entrega uma experiência auditiva imersiva com drivers de 40mm. Estrutura dobrável em alumínio, almofadas de couro sintético respirável e cabo removível de 3.5mm.', mainImage: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: true, isActive: true, images: [] },
    { name: 'Bluetooth Speaker 360°', slug: 'bluetooth-speaker-360', category: 'Áudio', price: 199, salePrice: 159, shortDesc: 'Caixa de som portátil com som 360° e bateria de 12 horas.', fullDesc: 'A Bluetooth Speaker 360° projeta som em todas as direções com potência de 20W RMS. Resistente à água IPX6, bateria de 12 horas. Design compacto e robusto para aventuras ao ar livre.', mainImage: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: false, isActive: true, images: [] },
    { name: 'Mechanical Keyboard RGB', slug: 'mechanical-keyboard-rgb', category: 'Gear', price: 249, salePrice: null, shortDesc: 'Teclado mecânico TKL com switches Cherry MX Red e iluminação RGB.', fullDesc: 'O Mechanical Keyboard RGB oferece a melhor experiência de digitação com switches Cherry MX Red. Layout TKL compacto, iluminação RGB personalizável por tecla, N-Key Rollover e cabo USB-C removível.', mainImage: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: true, isActive: true, images: [] },
    { name: 'Pro Gaming Gamepad', slug: 'pro-gaming-gamepad', category: 'Gear', price: 179, salePrice: 149, shortDesc: 'Controle gamer sem fio compatível com PC e consoles, vibração HD.', fullDesc: 'O Pro Gaming Gamepad combina ergonomia e precisão para uma experiência de jogo superior. Gatilhos adaptativos, vibração HD, bateria de 40 horas e conectividade USB-C.', mainImage: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=400&h=400&fit=crop', isBestSeller: true, isFeatured: true, isActive: true, images: [] },
    { name: 'HD Webcam 1080p', slug: 'hd-webcam-1080p', category: 'Gear', price: 129, salePrice: null, shortDesc: 'Webcam Full HD com microfone estéreo e autofoco para videoconferências.', fullDesc: 'A HD Webcam 1080p capta vídeo em Full HD a 30fps com autofoco. Microfone estéreo com cancelamento de ruído, campo de visão de 90° e conexão plug-and-play via USB.', mainImage: 'https://images.unsplash.com/photo-1615680022647-99c397cbcaea?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: false, isActive: true, images: [] },
    { name: 'Smart Watch Series X', slug: 'smart-watch-series-x', category: 'Tecnologia', price: 399, salePrice: 349, shortDesc: 'Smartwatch com monitor cardíaco, GPS e autonomia de 7 dias.', fullDesc: 'O Smart Watch Series X é o companheiro ideal para sua vida ativa. Monitor cardíaco 24/7, GPS integrado, mais de 100 modos esportivos, resistência à água 5ATM e bateria de 7 dias.', mainImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', isBestSeller: true, isFeatured: true, isActive: true, images: [] },
    { name: 'Mirrorless Camera 4K', slug: 'mirrorless-camera-4k', category: 'Tecnologia', price: 599, salePrice: null, shortDesc: 'Câmera mirrorless 24MP com vídeo 4K e estabilização óptica 5 eixos.', fullDesc: 'A Mirrorless Camera 4K captura imagens impressionantes com sensor APS-C de 24MP. Vídeo 4K a 60fps, estabilização em 5 eixos, autofoco por detecção de fase e dual-slot SD.', mainImage: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: true, isActive: true, images: [] },
    { name: 'External SSD 1TB', slug: 'external-ssd-1tb', category: 'Tecnologia', price: 219, salePrice: 189, shortDesc: 'SSD externo 1TB USB-C com velocidade de 1050MB/s e design compacto.', fullDesc: 'O External SSD 1TB oferece transferências ultrarrápidas de até 1050MB/s via USB 3.2 Gen 2. Resistente a quedas, compatível com PC, Mac e consoles modernos.', mainImage: 'https://images.unsplash.com/photo-1598986646512-9330bcc4c0dc?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: false, isActive: true, images: [] },
    { name: 'Slim Phone Case', slug: 'slim-phone-case', category: 'Acessórios', price: 49, salePrice: null, shortDesc: 'Capa ultrafina em TPU transparente com proteção MIL-SPEC.', fullDesc: 'A Slim Phone Case combina proteção militar com design minimalista. Material TPU de alta resistência com bordas elevadas para proteger câmera e tela.', mainImage: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400&h=400&fit=crop', isBestSeller: true, isFeatured: false, isActive: true, images: [] },
    { name: 'USB Flashdisk 128GB', slug: 'usb-flashdisk-128gb', category: 'Acessórios', price: 59, salePrice: 45, shortDesc: 'Pen drive 128GB USB 3.0 com design giratório e velocidade de 100MB/s.', fullDesc: 'O USB Flashdisk 128GB é compacto, rápido e confiável. Velocidade de leitura de 100MB/s via USB 3.0, design giratório sem tampa para perder.', mainImage: 'https://images.unsplash.com/photo-1618478594486-c65b899c4936?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: false, isActive: true, images: [] },
    { name: 'Smart Water Bottle', slug: 'smart-water-bottle', category: 'Acessórios', price: 79, salePrice: null, shortDesc: 'Garrafa inteligente com sensor de temperatura e lembrete de hidratação.', fullDesc: 'A Smart Water Bottle monitora sua hidratação com sensor de temperatura LED e lembretes de beber água. Material Tritan BPA-free, isolamento 24h frio / 12h quente.', mainImage: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop', isBestSeller: false, isFeatured: false, isActive: true, images: [] },
  ].map(p => ({ ...p, createdAt: now, updatedAt: now }))

  const { error: prodErr } = await supabase.from('Product').upsert(products, { onConflict: 'slug' })
  if (prodErr) console.error('Products error:', prodErr.message)
  else console.log('✅ 12 produtos criados')

  // Leads
  const { data: prods } = await supabase.from('Product').select('id').limit(3)
  const ids = (prods || []).map((p: { id: number }) => p.id)

  const leads = [
    { name: 'João Silva', email: 'joao.silva@email.com', phone: '+244 923 456 789', type: 'order', message: 'Gostaria de encomendar 2 unidades do Wireless Earphones Pro. Qual o prazo de entrega para Luanda?', status: 'new', productId: ids[0] || null },
    { name: 'Maria Santos', email: 'maria.santos@gmail.com', phone: '+244 912 345 678', type: 'contact', subject: 'Dúvida sobre garantia', message: 'Boa tarde! Quero saber qual é o período de garantia dos produtos e como funciona a troca em caso de defeito.', status: 'replied', productId: null },
    { name: 'Pedro Nkosi', email: 'pedro.nkosi@yahoo.com', phone: null, type: 'order', message: 'Tenho interesse no Smart Watch. Aceitam pagamento via transferência bancária?', status: 'in_progress', productId: ids[2] || null },
    { name: 'Ana Ferreira', email: 'ana.ferreira@outlook.com', phone: '+244 934 567 890', type: 'contact', subject: 'Parceria comercial', message: 'Olá! Represento uma empresa de tecnologia e gostaríamos de discutir uma possível parceria para revenda dos produtos RICO.', status: 'new', productId: null },
    { name: 'Carlos Mendes', email: 'carlos.m@gmail.com', phone: '+244 945 678 901', type: 'order', message: 'Quero comprar o Mechanical Keyboard RGB e o Pro Gaming Gamepad. Há desconto para compra de mais de um produto?', status: 'closed', notes: 'Cliente atendido. Compra realizada via transferência. Entregue em 28/04/2026.', productId: ids[1] || null },
  ].map(l => ({ ...l, createdAt: now, updatedAt: now }))

  const { error: leadErr } = await supabase.from('Lead').insert(leads)
  if (leadErr) console.error('Leads error:', leadErr.message)
  else console.log('✅ 5 leads criados')

  console.log('\n🎉 Seed concluído com sucesso!')
}

main().catch(console.error)
