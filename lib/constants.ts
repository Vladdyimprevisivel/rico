export const RICO = {
  name: 'RICO Store',
  tagline: 'O melhor estilo de vida',
  description: 'Produtos premium cuidadosamente seleccionados para quem exige qualidade, design e entrega directa em Angola.',

  contact: {
    phone: '+244 923 818 814',
    phonePlain: '244923818814',
    whatsapp: '244923818814',
    email: 'atendimento@rico.ao',
    address: 'São Paulo de Luanda, Rua do Cine São Paulo',
    city: 'Luanda, Angola',
  },

  hours: {
    store: 'Loja online disponível 24/7',
    delivery: 'Entregas: 8h–17h · Segunda a Sábado',
    support: 'Suporte: 8h–17h · Seg a Sáb',
  },

  social: {
    instagram: '#',
    facebook: '#',
    twitter: '#',
    linkedin: '#',
  },
}

export const WA_MSG = (text: string) =>
  `https://wa.me/${RICO.contact.whatsapp}?text=${encodeURIComponent(text)}`
