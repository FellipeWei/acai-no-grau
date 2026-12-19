import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { combos, specials, type Combo } from '../data/menu'
import { useCart } from '../state/cart'
import { money } from '../lib/format'
import { Render } from './Render'
import './Combos.css'

function ComboCard({ combo, index, feature = false }: { combo: Combo; index: number; feature?: boolean }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const extras = combo.items.filter((i) => i !== 'Açaí')

  const onAdd = () => {
    add({
      key: `combo:${combo.id}`,
      kind: 'combo',
      name: combo.name,
      details: [combo.sizeLabel, extras.join(', ')],
      unitPrice: combo.price,
      visuals: combo.visuals,
      base: combo.base,
      vessel: combo.vessel,
    })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article
      className={`combo ${feature ? 'combo--feature' : ''}`}
      data-reveal
      style={{ '--d': `${(index % 3) * 0.08}s` } as React.CSSProperties}
    >
      <div className="combo__media">
        {combo.badge && <span className="combo__badge">{combo.badge}</span>}
        <Render
          spec={{ type: 'cup', toppings: combo.visuals, base: combo.base, vessel: combo.vessel, size: feature ? 820 : 720 }}
          alt={combo.vessel === 'lata' ? `Lata de ${combo.name.toLowerCase()}` : combo.vessel === 'pote' ? combo.name : `Copo do combo ${combo.name}`}
        />
      </div>
      <div className="combo__body">
        <h3 className="combo__name">{combo.name}</h3>
        <p className="combo__desc">{combo.description}</p>
        <ul className="combo__meta" aria-label="Detalhes">
          <li>{combo.sizeLabel}</li>
          <li>
            {extras.length} {extras.length === 1 ? 'complemento' : 'complementos'}
          </li>
        </ul>
        <p className="combo__items">{extras.join(' · ')}</p>
        <div className="combo__foot">
          <span className="price combo__price">{money(combo.price)}</span>
          <button type="button" className={`btn combo__add ${added ? 'is-added' : ''}`} onClick={onAdd}>
            {added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {added ? 'Na sacola' : 'Adicionar'}
            <span className="sr-only"> {combo.name}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function Combos() {
  const [all, setAll] = useState(false)
  const list = all ? combos : combos.slice(0, 6)
  return (
    <section id="combos" className="combos" aria-labelledby="combos-title">
      <div className="wrap">
        <header className="combos__head">
          <div>
            <span className="eyebrow" data-reveal>
              Combos do grau
            </span>
            <h2 id="combos-title" className="section-title" data-reveal>
              Escolha um combo <em>e peça já</em>
            </h2>
          </div>
          <p className="lead" data-reveal>
            A novidade na lata, o pote de 1 litro para dividir e os combos favoritos da casa, já montados.
          </p>
        </header>

        <div className="combos__specials">
          {specials.map((c, i) => (
            <ComboCard key={c.id} combo={c} index={i} feature />
          ))}
        </div>

        <div className="combos__grid">
          {list.map((c, i) => (
            <ComboCard key={c.id} combo={c} index={i} />
          ))}
        </div>

        {!all && combos.length > 6 && (
          <div className="combos__more">
            <button type="button" className="btn btn--ghost" onClick={() => setAll(true)}>
              Ver mais {combos.length - 6} combos
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
