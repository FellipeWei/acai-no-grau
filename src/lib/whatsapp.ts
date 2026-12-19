import { store } from '../data/store'
import type { CartItem } from '../state/cart'
import { money } from './format'

export type Checkout = {
  name: string
  mode: 'entrega' | 'retirada'
  address: string
  payment: 'Pix' | 'Cartão' | 'Dinheiro'
  change: string
  notes: string
}

/** Monta a mensagem do pedido, organizada para o atendente ler rápido. */
export function orderMessage(items: CartItem[], totals: { subtotal: number; delivery: number; total: number }, c: Checkout) {
  const lines: string[] = []
  lines.push(`*Novo pedido · ${store.name}*`, '')
  items.forEach((i) => {
    lines.push(`*${i.qty}x ${i.name}* · ${money(i.unitPrice * i.qty)}`)
    i.details.filter(Boolean).forEach((d) => lines.push(`   • ${d}`))
  })
  lines.push('')
  lines.push(`Subtotal: ${money(totals.subtotal)}`)
  lines.push(`Entrega: ${c.mode === 'retirada' ? 'retirada no balcão' : totals.delivery ? money(totals.delivery) : 'a combinar'}`)
  lines.push(`*Total: ${money(totals.total)}*`)
  lines.push('')
  lines.push(`Nome: ${c.name.trim()}`)
  lines.push(`Recebimento: ${c.mode === 'entrega' ? 'Entrega' : 'Retirada'}`)
  if (c.mode === 'entrega') lines.push(`Endereço: ${c.address.trim()}`)
  lines.push(`Pagamento: ${c.payment}${c.payment === 'Dinheiro' && c.change.trim() ? ` (troco para ${c.change.trim()})` : ''}`)
  if (c.notes.trim()) lines.push(`Observações: ${c.notes.trim()}`)
  return lines.join('\n')
}

export function whatsappLink(message: string, phone: string = store.whatsapp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
