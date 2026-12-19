import { ArrowUpRight } from 'lucide-react'
import { store } from '../data/store'
import { Render } from './Render'
import './About.css'

const pillars = [
  { title: 'Qualidade', text: 'Polpa de açaí de verdade, batida grossa e servida bem gelada. Sem misturas para render.' },
  { title: 'Sabor', text: 'Doce na medida, encorpado e cremoso da primeira à última colherada.' },
  { title: 'Ingredientes', text: 'Frutas cortadas no dia, cremes da casa e mais de 20 complementos para combinar.' },
  { title: 'Experiência', text: 'Do balcão ao delivery, o copo chega montado com capricho, do jeito que você pediu.' },
]

export function About() {
  return (
    <section id="sobre" className="about" aria-labelledby="sobre-title">
      <div className="wrap about__grid">
        <div className="about__text">
          <span className="eyebrow eyebrow--light" data-reveal>
            Sobre nós
          </span>
          <h2 id="sobre-title" className="about__title" data-reveal>
            Açaí que sai <em>no grau</em>
          </h2>
          <p className="about__lead" data-reveal>
            Somos uma açaiteria de {store.city.split(',')[0]} feita por quem ama açaí cremoso e moto empinada. O nome
            é promessa: cada copo sai caprichado, no ponto e com a cara da casa.
          </p>

          <ol className="about__pillars">
            {pillars.map((p, i) => (
              <li key={p.title} data-reveal style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
                <span className="about__num">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>

          <a className="btn btn--light" href={store.instagram} target="_blank" rel="noreferrer">
            Ver no Instagram <ArrowUpRight aria-hidden="true" />
          </a>
        </div>

        {/*
          Composição de imagens: hoje usa renders 3D do próprio copo.
          Para usar fotos reais da loja, troque os <Render> por <img src="/fotos/sua-foto.jpg">.
        */}
        <div className="about__visual">
          <div className="about__frame about__frame--main img-reveal" data-parallax="-0.06">
            <Render spec={{ type: 'closeup', toppings: ['morango', 'banana', 'granola', 'leitePo', 'caldaChocolate'], base: 'ninho', size: 900 }} alt="Topo de um copo de açaí com morango, banana, granola e calda de chocolate" />
          </div>
          <div className="about__frame about__frame--a img-reveal" data-parallax="0.08">
            <Render spec={{ type: 'ingredient', visual: 'morango', size: 480 }} alt="Morangos frescos" />
          </div>
          <div className="about__frame about__frame--b img-reveal" data-parallax="0.14">
            <Render spec={{ type: 'ingredient', visual: 'granola', size: 480 }} alt="Granola crocante" />
          </div>
          <img className="about__seal" src="/brand/logo.png" alt="Selo Açaí no Grau" width={180} height={180} loading="lazy" />
        </div>
      </div>
    </section>
  )
}
