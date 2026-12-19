/**
 * Dados da loja. Edite aqui para mudar contato, horários e links.
 * Fonte: perfil @acai_nograu26 e cardápio digital (ola.click).
 */
export const store = {
  name: 'Açaí no Grau',
  tagline: 'O sabor que impressiona',
  city: 'Carangola, MG',
  /** Número no formato internacional, só dígitos (usado no link do WhatsApp). */
  whatsapp: '5532998222471',
  whatsappDisplay: '(32) 99822-2471',
  instagram: 'https://www.instagram.com/acai_nograu26/',
  instagramHandle: '@acai_nograu26',
  orderOnline: 'https://acai-no-grau-11.ola.click/products',
  hours: [
    { days: 'Segunda a sábado', time: '20h às 00h' },
    { days: 'Domingo', time: '16h às 00h' },
  ],
} as const
