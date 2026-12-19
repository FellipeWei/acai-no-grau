import { useEffect, useState } from 'react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../state/cart'
import { store } from '../data/store'
import './Header.css'

const links = [
  { href: '#inicio', label: 'Início' },
  { href: '#combos', label: 'Combos' },
  { href: '#monte', label: 'Monte seu açaí' },
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#sobre', label: 'Sobre nós' },
  { href: '#contato', label: 'Contato' },
]

export function Header() {
  const { count, setOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [bump, setBump] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // pulinho no ícone quando a quantidade muda
  useEffect(() => {
    if (!count) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 450)
    return () => clearTimeout(t)
  }, [count])

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu])

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''} ${menu ? 'is-menu' : ''}`}>
      <div className="header__bar wrap">
        <a className="header__logo" href="#inicio" data-intro="logo" aria-label={`${store.name}, voltar ao início`}>
          <img src="/brand/logo.png" alt="" width={52} height={52} />
          <span className="header__name">
            Açaí <strong>no Grau</strong>
          </span>
        </a>

        <nav className="header__nav" aria-label="Principal">
          {links.map((l) => (
            <a key={l.href} href={l.href} data-intro="nav">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="header__right">
          <button
            type="button"
            className={`header__cart ${bump ? 'is-bump' : ''}`}
            onClick={() => setOpen(true)}
            data-intro="nav"
            aria-label={`Abrir sacola, ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            <ShoppingBag aria-hidden="true" />
            {count > 0 && <span className="header__count">{count}</span>}
          </button>
          <button
            type="button"
            className="header__toggle"
            onClick={() => setMenu((v) => !v)}
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" className="header__sheet" hidden={!menu}>
        <nav aria-label="Menu" className="wrap">
          {links.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => setMenu(false)} style={{ '--i': i } as React.CSSProperties}>
              {l.label}
            </a>
          ))}
        </nav>
        <p className="header__sheet-info wrap">
          {store.city} · Seg. a sáb. 20h às 00h · Dom. 16h às 00h
        </p>
      </div>
    </header>
  )
}
