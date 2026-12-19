import { ArrowUpRight, Clock, MapPin } from 'lucide-react'
import { store } from '../data/store'
import { whatsappLink } from '../lib/whatsapp'
import { Moto } from './Moto'
import './Footer.css'

export function Footer() {
  return (
    <footer id="contato" className="footer" aria-labelledby="contato-title">
      <div className="wrap footer__cta">
        <h2 id="contato-title" className="footer__title" data-reveal>
          Bateu a vontade? <em>Peça agora.</em>
        </h2>
        <div className="footer__moto" data-reveal>
          <Moto animate angle={22} />
        </div>
        <div className="footer__actions" data-reveal>
          <a className="btn btn--light" href={whatsappLink(`Olá! Vim pelo site do ${store.name} e quero fazer um pedido.`)} target="_blank" rel="noreferrer">
            Pedir pelo WhatsApp <ArrowUpRight aria-hidden="true" />
          </a>
          <a className="btn btn--ghost footer__ghost" href={store.orderOnline} target="_blank" rel="noreferrer">
            Cardápio digital
          </a>
        </div>
      </div>

      <div className="wrap footer__cols">
        <div>
          <h3>
            <Clock aria-hidden="true" /> Horários
          </h3>
          <ul>
            {store.hours.map((h) => (
              <li key={h.days}>
                <span>{h.days}</span>
                <strong>{h.time}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>
            <MapPin aria-hidden="true" /> Onde estamos
          </h3>
          <ul>
            <li>{store.city}</li>
            <li>Delivery e retirada</li>
          </ul>
        </div>
        <div>
          <h3>Contato</h3>
          <ul>
            <li>
              <a href={whatsappLink('Olá!')} target="_blank" rel="noreferrer">
                WhatsApp {store.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={store.instagram} target="_blank" rel="noreferrer">
                Instagram {store.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3>Navegue</h3>
          <ul>
            <li>
              <a href="#combos">Combos</a>
            </li>
            <li>
              <a href="#monte">Monte seu açaí</a>
            </li>
            <li>
              <a href="#cardapio">Cardápio</a>
            </li>
            <li>
              <a href="#sobre">Sobre nós</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__word" aria-hidden="true">
        Açaí no grau
      </div>

      <div className="wrap footer__base">
        <span>
          © {new Date().getFullYear()} {store.name} · {store.tagline}
        </span>
        <a href="#inicio">Voltar ao topo ↑</a>
      </div>
    </footer>
  )
}
