import { useEffect } from 'react'
import PageHero from '../components/PageHero.jsx'
import ProcessSteps from '../components/home/ProcessSteps.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import Icon, { WhatsIcon } from '../components/Icon.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { Link } from '../lib/router.jsx'
import { whatsappLink } from '../config/site.js'
import './ServicesPage.css'

/** /servicos — todos os serviços da loja numa página só, cada um levando à sua página. */
export default function ServicesPage({ content }) {
  const { services, settings } = content

  useEffect(() => {
    document.title = `Serviços | ${settings.siteName}`
  }, [settings.siteName])

  return (
    <>
      <PageHero
        id="servicos"
        label="Serviços"
        eyebrow={`${services.length} serviços · do primeiro carro à frota`}
        title="Tudo o que gira em volta do seu carro."
        intro="Comprar, vender, trocar, financiar ou só resolver a papelada: escolha por onde começar. Cada serviço tem a sua página com modalidades, passo a passo e dúvidas."
      >
        <a
          href={whatsappLink(`${settings.catchphrases?.hello ?? 'Olá'}! Não sei qual serviço escolher, pode me ajudar?`, settings.whatsapp)}
          className="btn btn--light btn--block"
          target="_blank"
          rel="noreferrer"
        >
          <WhatsIcon /> Não sei qual escolher
        </a>
      </PageHero>

      <section className="section" aria-label="Lista de serviços">
        <div className="container">
          <ol className="svc-index">
            {services.map((s, i) => (
              <Reveal as="li" key={s.slug} className="svc-index__item" delay={i * 0.05}>
                <Link to={`/servicos/${s.slug}`} className="svc-index__row">
                  <span className="svc-index__num num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="svc-index__icon">
                    <Icon name={s.icon} />
                  </span>
                  <span className="svc-index__body">
                    <strong className="svc-index__title display">{s.title}</strong>
                    <span className="svc-index__tagline">{s.tagline}</span>
                    {s.modalities?.length > 0 && (
                      <span className="svc-index__mods">
                        {s.modalities.map((m) => (
                          <span key={m.name} className="svc-index__mod">
                            {m.name}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="svc-index__go" aria-hidden="true">
                    →
                  </span>
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <ProcessSteps steps={settings.steps} />
      <CtaBanner id="cta-servicos" settings={settings} />
    </>
  )
}
