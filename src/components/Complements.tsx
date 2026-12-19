import { useState } from 'react'
import { categories, sizes, toppings, type CategoryId } from '../data/menu'
import { money } from '../lib/format'
import { Render } from './Render'
import './Complements.css'

export function Complements() {
  const [cat, setCat] = useState<CategoryId | 'todos'>('todos')
  const shown = categories.filter((c) => cat === 'todos' || c.id === cat)

  return (
    <section id="cardapio" className="menu" aria-labelledby="cardapio-title">
      <div className="wrap">
        <header className="menu__head">
          <div>
            <span className="eyebrow" data-reveal>
              Cardápio
            </span>
            <h2 id="cardapio-title" className="section-title" data-reveal>
              Tamanhos e <em>complementos</em>
            </h2>
          </div>
          <ul className="menu__sizes" aria-label="Preços por tamanho" data-reveal>
            {sizes.map((s) => (
              <li key={s.id}>
                <span>{s.label}</span>
                <strong className="price">{money(s.price)}</strong>
              </li>
            ))}
          </ul>
        </header>

        <div className="menu__filters" role="group" aria-label="Filtrar por categoria">
          {[{ id: 'todos' as const, name: 'Todos' }, ...categories].map((c) => (
            <button key={c.id} type="button" className={`chip ${cat === c.id ? 'is-on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
              {c.name}
            </button>
          ))}
        </div>

        {shown.map((c) => (
          <div key={c.id} className="menu__cat">
            <div className="menu__cat-head">
              <h3>{c.name}</h3>
              <p>{c.blurb}</p>
            </div>
            <ul className="menu__grid">
              {toppings
                .filter((t) => t.category === c.id)
                .map((t) => (
                  <li key={t.id} className="item">
                    <div className="item__media">
                      <Render spec={{ type: 'ingredient', visual: t.visual, size: 420 }} alt={t.name} />
                    </div>
                    <div className="item__body">
                      <h4>{t.name}</h4>
                      <p>{t.description}</p>
                      <span className={`item__tag ${t.price ? 'is-paid' : ''}`}>{t.price ? `+ ${money(t.price)}` : 'Incluso'}</span>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
