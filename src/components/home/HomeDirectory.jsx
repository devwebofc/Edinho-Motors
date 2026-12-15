import Media from '../Media.jsx'
import Icon from '../Icon.jsx'
import SplitText from '../motion/SplitText.jsx'
import Reveal from '../motion/Reveal.jsx'
import { Link } from '../../lib/router.jsx'
import './HomeDirectory.css'

/** Atalhos da home para as páginas do site: cada seção agora mora na sua própria página. */
export default function HomeDirectory({ settings, services, sold }) {
  const info = settings.influencer
  const pages = [
    { to: '/servicos', icon: 'store', title: 'Serviços', text: `${services.length} formas de negociar: troca, compra, financiamento, consignação e documentação.` },
    { to: '/vendidos', icon: 'check', title: 'Vendidos!', text: `${sold.length} catiras fechadas, com o que entrou, o que saiu e a volta de cada uma.` },
    { to: '/como-funciona', icon: 'swap', title: 'Como funciona', text: 'Três passos, a calculadora da volta e as dúvidas de quem vai trazer o carro.' },
    { to: '/contato', icon: 'phone', title: 'Contato', text: `${settings.hours}. WhatsApp, endereço e mensagem pronta.` },
  ]

  return (
    <section className="dir section" aria-labelledby="dir-title">
      <div className="container">
        <header className="sec-head">
          <Reveal as="p" className="meta" variant="fade">
            Navegue pela loja
          </Reveal>
          <SplitText as="h2" id="dir-title" className="sec-head__title display" text="Escolha por onde começar." />
        </header>

        <div className="dir__grid">
          <Reveal className="dir__edinho section--dark">
            <Link to="/o-edinho" className="dir__edinho-link">
              <Media image={info.portrait} alt={`${info.name}, ${info.role}`} className="dir__photo" width={700} reveal={false} />
              <span className="dir__edinho-text">
                <span className="meta">O Edinho · {info.role}</span>
                <strong className="display">{info.title}</strong>
                <span className="dir__quote">“{settings.catchphrases?.onScreen}”</span>
                <span className="link-arrow">Conhecer o Edinho</span>
              </span>
            </Link>
          </Reveal>

          <ul className="dir__list">
            {pages.map((p, i) => (
              <Reveal as="li" key={p.to} delay={0.05 + i * 0.06}>
                <Link to={p.to} className="dir__tile">
                  <span className="dir__icon">
                    <Icon name={p.icon} />
                  </span>
                  <span className="dir__body">
                    <strong className="display">{p.title}</strong>
                    <span>{p.text}</span>
                  </span>
                  <span className="dir__go" aria-hidden="true">
                    →
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
