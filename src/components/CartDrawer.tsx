import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../state/cart'
import { money } from '../lib/format'
import { orderMessage, whatsappLink, type Checkout } from '../lib/whatsapp'
import { Render } from './Render'
import type { VisualKey } from '../three/ingredients'
import type { CupBase, Vessel } from '../three/cup'
import './CartDrawer.css'

const emptyCheckout: Checkout = { name: '', mode: 'entrega', address: '', payment: 'Pix', change: '', notes: '' }

export function CartDrawer() {
  const cart = useCart()
  const { items, open, setOpen } = cart
  const [step, setStep] = useState<'cart' | 'checkout'>('cart')
  const [form, setForm] = useState<Checkout>(emptyCheckout)
  const [errors, setErrors] = useState<Partial<Record<keyof Checkout, string>>>({})
  const panel = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  // foco, Esc e trava de rolagem
  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement as HTMLElement
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      lastFocus.current?.focus()
    }
  }, [open, setOpen])

  useEffect(() => {
    if (!items.length) setStep('cart')
  }, [items.length])

  const set = <K extends keyof Checkout>(k: K, v: Checkout[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (form.name.trim().length < 2) errs.name = 'Diga seu nome para o pedido.'
    if (form.mode === 'entrega' && form.address.trim().length < 6) errs.address = 'Informe rua, número e bairro.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const msg = orderMessage(items, cart, form)
    window.open(whatsappLink(msg), '_blank', 'noopener')
  }

  return (
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer__scrim" onClick={() => setOpen(false)} />
      <div
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sacola-title"
        tabIndex={-1}
        ref={panel}
        inert={!open}
      >
        <div className="drawer__head">
          {step === 'checkout' ? (
            <button type="button" className="drawer__icon" onClick={() => setStep('cart')} aria-label="Voltar para a sacola">
              <ArrowLeft aria-hidden="true" />
            </button>
          ) : (
            <span className="drawer__icon drawer__icon--static" aria-hidden="true">
              <ShoppingBag />
            </span>
          )}
          <h2 id="sacola-title">{step === 'cart' ? 'Sua sacola' : 'Finalizar pedido'}</h2>
          <button type="button" className="drawer__icon" onClick={() => setOpen(false)} aria-label="Fechar sacola">
            <X aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <img src="/brand/logo.png" alt="" width={120} height={120} />
            <p>Sua sacola está vazia.</p>
            <a className="btn" href="#combos" onClick={() => setOpen(false)}>
              Ver os combos
            </a>
          </div>
        ) : step === 'cart' ? (
          <>
            <ul className="drawer__list">
              {items.map((i) => (
                <li key={i.key} className="line">
                  <div className="line__img">
                    <Render
                      spec={{
                        type: 'cup',
                        toppings: (i.visuals ?? []) as VisualKey[],
                        base: (i.base ?? 'tradicional') as CupBase,
                        vessel: (i.vessel ?? 'copo') as Vessel,
                        size: 320,
                      }}
                      alt=""
                    />
                  </div>
                  <div className="line__body">
                    <div className="line__top">
                      <h3>{i.name}</h3>
                      <button type="button" className="line__remove" onClick={() => cart.remove(i.key)} aria-label={`Remover ${i.name}`}>
                        <Trash2 aria-hidden="true" />
                      </button>
                    </div>
                    <ul className="line__details">
                      {i.details.filter(Boolean).map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <div className="line__foot">
                      <div className="qty qty--sm" role="group" aria-label={`Quantidade de ${i.name}`}>
                        <button type="button" onClick={() => cart.setQty(i.key, i.qty - 1)} aria-label="Diminuir">
                          <Minus aria-hidden="true" />
                        </button>
                        <output>{i.qty}</output>
                        <button type="button" onClick={() => cart.setQty(i.key, i.qty + 1)} aria-label="Aumentar">
                          <Plus aria-hidden="true" />
                        </button>
                      </div>
                      <strong className="price">{money(i.unitPrice * i.qty)}</strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer__foot">
              <dl className="totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(cart.subtotal)}</dd>
                </div>
                <div>
                  <dt>Entrega</dt>
                  <dd>{cart.delivery ? money(cart.delivery) : 'A combinar'}</dd>
                </div>
                <div className="totals__total">
                  <dt>Total</dt>
                  <dd className="price">{money(cart.total)}</dd>
                </div>
              </dl>
              <button type="button" className="btn btn--block" onClick={() => setStep('checkout')}>
                Continuar para o pedido
              </button>
              <button type="button" className="drawer__clear" onClick={cart.clear}>
                Esvaziar sacola
              </button>
            </div>
          </>
        ) : (
          <form className="checkout" onSubmit={send} noValidate>
            <div className="checkout__fields">
              <label className="field">
                <span>Seu nome</span>
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'err-name' : undefined}
                />
                {errors.name && (
                  <em id="err-name" className="field__err">
                    {errors.name}
                  </em>
                )}
              </label>

              <fieldset className="field field--seg">
                <legend>Como quer receber?</legend>
                {(['entrega', 'retirada'] as const).map((m) => (
                  <label key={m} className={form.mode === m ? 'is-on' : ''}>
                    <input type="radio" name="mode" checked={form.mode === m} onChange={() => set('mode', m)} />
                    {m === 'entrega' ? 'Entrega' : 'Retirada'}
                  </label>
                ))}
              </fieldset>

              {form.mode === 'entrega' && (
                <label className="field">
                  <span>Endereço de entrega</span>
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => set('address', e.target.value)}
                    autoComplete="street-address"
                    placeholder="Rua, número, bairro e referência"
                    aria-invalid={!!errors.address}
                    aria-describedby={errors.address ? 'err-address' : undefined}
                  />
                  {errors.address && (
                    <em id="err-address" className="field__err">
                      {errors.address}
                    </em>
                  )}
                </label>
              )}

              <fieldset className="field field--seg">
                <legend>Pagamento</legend>
                {(['Pix', 'Cartão', 'Dinheiro'] as const).map((p) => (
                  <label key={p} className={form.payment === p ? 'is-on' : ''}>
                    <input type="radio" name="payment" checked={form.payment === p} onChange={() => set('payment', p)} />
                    {p}
                  </label>
                ))}
              </fieldset>

              {form.payment === 'Dinheiro' && (
                <label className="field">
                  <span>Troco para quanto?</span>
                  <input value={form.change} onChange={(e) => set('change', e.target.value)} inputMode="decimal" placeholder="Ex.: R$ 50" />
                </label>
              )}

              <label className="field">
                <span>Observações (opcional)</span>
                <textarea rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Ex.: sem granola, mais calda" />
              </label>
            </div>

            <div className="drawer__foot">
              <dl className="totals">
                <div className="totals__total">
                  <dt>Total</dt>
                  <dd className="price">{money(cart.total)}</dd>
                </div>
              </dl>
              <button type="submit" className="btn btn--block btn--wa">
                <WhatsIcon /> Enviar pedido pelo WhatsApp
              </button>
              <p className="checkout__note">O WhatsApp abre com o pedido pronto. É só tocar em enviar.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.08c-.24.68-1.4 1.3-1.94 1.34-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.83 0-1.34.7-2 .95-2.28.25-.27.54-.34.72-.34l.52.01c.17.01.39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.34Z" />
    </svg>
  )
}
