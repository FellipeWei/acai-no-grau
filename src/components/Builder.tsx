import { Suspense, lazy, useMemo, useRef, useState } from 'react'
import { Check, Minus, Plus, RotateCcw, ShoppingBag } from 'lucide-react'
import { bases, groups, sizes, toppings, toppingById, type BaseId, type GroupId } from '../data/menu'
import { useCart } from '../state/cart'
import { money } from '../lib/format'
import { useInView, useLite, useReducedMotion } from '../hooks/useMedia'
import type { VisualKey } from '../three/ingredients'
import './Builder.css'

const BuilderScene = lazy(() => import('../three/BuilderScene'))

type Picks = Record<GroupId, string[]>
const emptyPicks = (): Picks => ({ complementos: [], frutas: [], coberturas: [], acrescimos: [] })

export function Builder() {
  const { add } = useCart()
  const stageRef = useRef<HTMLDivElement>(null)
  const near = useInView(stageRef, '300px')
  const reduced = useReducedMotion()
  const lite = useLite()
  const [mounted, setMounted] = useState(false)
  if (near && !mounted) setMounted(true)

  const [sizeId, setSizeId] = useState(sizes[1].id)
  const [baseId, setBaseId] = useState<BaseId>('tradicional')
  const [picks, setPicks] = useState<Picks>(() => ({ ...emptyPicks(), complementos: ['granola', 'leite-po'], frutas: ['banana'] }))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [warn, setWarn] = useState<GroupId | null>(null)

  const size = sizes.find((s) => s.id === sizeId)!
  const base = bases.find((b) => b.id === baseId)!
  const chosen = Object.values(picks).flat()
  const extrasPrice = chosen.reduce((s, id) => s + toppingById[id].price, 0)
  const unit = size.price + base.price + extrasPrice
  const total = unit * qty

  const visuals = useMemo(() => chosen.map((id) => toppingById[id].visual) as VisualKey[], [chosen.join('|')])

  const toggle = (group: GroupId, id: string) => {
    setPicks((p) => {
      const list = p[group]
      if (list.includes(id)) return { ...p, [group]: list.filter((x) => x !== id) }
      const max = groups.find((g) => g.id === group)!.max
      if (list.length >= max) {
        setWarn(group)
        window.setTimeout(() => setWarn(null), 900)
        return p
      }
      return { ...p, [group]: [...list, id] }
    })
  }

  const reset = () => {
    setSizeId(sizes[1].id)
    setBaseId('tradicional')
    setPicks(emptyPicks())
    setQty(1)
  }

  const names = (g: GroupId) => picks[g].map((id) => toppingById[id].name)

  const onAdd = () => {
    const details = [base.name]
    groups.forEach((g) => {
      if (picks[g.id].length) details.push(`${g.name}: ${names(g.id).join(', ')}`)
    })
    add(
      {
        key: `custom:${sizeId}:${baseId}:${[...chosen].sort().join(',')}`,
        kind: 'custom',
        name: `Açaí do seu jeito · ${size.label}`,
        details,
        unitPrice: unit,
        visuals,
        base: baseId,
        vessel: size.vessel,
      },
      qty,
    )
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <section id="monte" className="builder" aria-labelledby="monte-title">
      <div className="wrap builder__head">
        <span className="eyebrow" data-reveal>
          Monte do seu jeito
        </span>
        <h2 id="monte-title" className="section-title" data-reveal>
          Monte seu açaí <em>em quatro passos</em>
        </h2>
      </div>

      <div className="wrap builder__grid">
        <div className="builder__stage" ref={stageRef}>
          <div className="builder__canvas">
            {mounted && (
              <Suspense fallback={null}>
                <BuilderScene
                  toppings={visuals}
                  base={baseId}
                  vessel={size.vessel}
                  scale={size.scale}
                  active={near}
                  reduced={reduced}
                  lite={lite}
                />
              </Suspense>
            )}
          </div>
          <div className="builder__stage-info">
            <span className="builder__size-tag">{size.label}</span>
            <span className="builder__live price">{money(unit)}</span>
          </div>
          <p className="builder__hint">Arraste para girar o copo</p>
        </div>

        <div className="builder__steps">
          {/* Etapa 1 */}
          <fieldset className="step">
            <legend className="step__title">
              <span className="step__n">1</span> Escolha o tamanho
            </legend>
            <div className="opts opts--sizes">
              {sizes.map((s) => (
                <label key={s.id} className={`opt opt--size ${s.id === sizeId ? 'is-on' : ''}`}>
                  <input type="radio" name="tamanho" value={s.id} checked={s.id === sizeId} onChange={() => setSizeId(s.id)} />
                  <span
                    className={`opt__cup ${s.vessel === 'pote' ? 'opt__cup--pote' : ''}`}
                    style={{ '--h': s.scale } as React.CSSProperties}
                    aria-hidden="true"
                  />
                  <span className="opt__name">{s.label}</span>
                  <span className="opt__price">{money(s.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Etapa 2 */}
          <fieldset className="step">
            <legend className="step__title">
              <span className="step__n">2</span> Escolha a base
            </legend>
            <div className="opts opts--bases">
              {bases.map((b) => (
                <label key={b.id} className={`opt opt--base ${b.id === baseId ? 'is-on' : ''}`}>
                  <input type="radio" name="base" value={b.id} checked={b.id === baseId} onChange={() => setBaseId(b.id)} />
                  <span className={`opt__swatch opt__swatch--${b.id}`} aria-hidden="true" />
                  <span>
                    <span className="opt__name">{b.name}</span>
                    <span className="opt__desc">{b.description}</span>
                  </span>
                  <span className="opt__price">{b.price ? `+ ${money(b.price)}` : 'Incluso'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Etapa 3 */}
          <fieldset className="step">
            <legend className="step__title">
              <span className="step__n">3</span> Escolha os complementos
            </legend>
            {groups.map((g) => (
              <div key={g.id} className={`group ${warn === g.id ? 'is-warn' : ''}`}>
                <div className="group__head">
                  <h3>{g.name}</h3>
                  <span className="group__count" aria-live="polite">
                    {picks[g.id].length}/{g.max} · {g.hint}
                  </span>
                </div>
                <div className="chips">
                  {toppings
                    .filter((t) => t.group === g.id)
                    .map((t) => {
                      const on = picks[g.id].includes(t.id)
                      const full = !on && picks[g.id].length >= g.max
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={`chip ${on ? 'is-on' : ''} ${full ? 'is-full' : ''}`}
                          aria-pressed={on}
                          onClick={() => toggle(g.id, t.id)}
                        >
                          {on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                          {t.name}
                          {t.price > 0 && <span className="chip__price">+{money(t.price)}</span>}
                        </button>
                      )
                    })}
                </div>
              </div>
            ))}
          </fieldset>

          {/* Etapa 4 */}
          <div className="step step--summary">
            <h3 className="step__title">
              <span className="step__n">4</span> Confira e finalize
            </h3>
            <dl className="summary">
              <div>
                <dt>Tamanho</dt>
                <dd>
                  {size.label} <span>{money(size.price)}</span>
                </dd>
              </div>
              <div>
                <dt>Base</dt>
                <dd>
                  {base.name} <span>{base.price ? money(base.price) : 'Incluso'}</span>
                </dd>
              </div>
              <div>
                <dt>Complementos</dt>
                <dd>{chosen.length ? chosen.map((id) => toppingById[id].name).join(', ') : 'Nenhum ainda'}</dd>
              </div>
              {extrasPrice > 0 && (
                <div>
                  <dt>Acréscimos</dt>
                  <dd>
                    {names('acrescimos').join(', ')} <span>{money(extrasPrice)}</span>
                  </dd>
                </div>
              )}
            </dl>

            <div className="summary__foot">
              <div className="qty" role="group" aria-label="Quantidade">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuir quantidade" disabled={qty <= 1}>
                  <Minus aria-hidden="true" />
                </button>
                <output aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Aumentar quantidade">
                  <Plus aria-hidden="true" />
                </button>
              </div>
              <div className="summary__total">
                <span>Total</span>
                <strong className="price">{money(total)}</strong>
              </div>
            </div>

            <div className="summary__actions">
              <button type="button" className={`btn btn--block ${added ? 'is-added' : ''}`} onClick={onAdd}>
                {added ? <Check aria-hidden="true" /> : <ShoppingBag aria-hidden="true" />}
                {added ? 'Adicionado à sacola' : 'Adicionar à sacola'}
              </button>
              <button type="button" className="builder__reset" onClick={reset}>
                <RotateCcw aria-hidden="true" /> Recomeçar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
