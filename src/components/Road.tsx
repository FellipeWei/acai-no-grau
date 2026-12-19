import { Moto } from './Moto'
import './Road.css'

const WORDS = ['O sabor que impressiona', 'Açaí no grau', 'Batido na hora', 'Delivery em Carangola']

/**
 * Faixa entre seções: frase da marca correndo com motos empinando entre as
 * palavras, e uma moto atravessando a "pista" logo abaixo.
 */
export function Road() {
  const row = (
    <div className="road__row">
      {WORDS.map((w) => (
        <span key={w} className="road__item">
          <span className="road__word">{w}</span>
          <span className="road__moto">
            <Moto angle={16} />
          </span>
        </span>
      ))}
    </div>
  )
  return (
    <div className="road" role="presentation">
      <div className="road__track" aria-hidden="true">
        {row}
        {row}
      </div>
      <div className="road__lane" aria-hidden="true">
        <span className="road__rider">
          <Moto animate angle={18} />
        </span>
      </div>
    </div>
  )
}
