import { useEffect } from 'react'
import PageHero from '../components/PageHero.jsx'
import ProcessSteps from '../components/home/ProcessSteps.jsx'
import CatiraCalculator from '../components/home/CatiraCalculator.jsx'
import Highlights from '../components/home/Highlights.jsx'
import ServiceFaq from '../components/service/ServiceFaq.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import { Link } from '../lib/router.jsx'
import '../components/negotiation/Negotiation.css'

/** /como-funciona — o passo a passo da catira, a calculadora da volta e as dúvidas. */
export default function HowItWorksPage({ content }) {
  const { settings, vehicles, services } = content
  const faq = services.find((s) => s.slug === 'troca-e-catira')?.faq ?? services.flatMap((s) => s.faq ?? []).slice(0, 6)

  useEffect(() => {
    document.title = `Como funciona a troca | ${settings.siteName}`
  }, [settings.siteName])

  return (
    <>
      <PageHero
        id="como-funciona"
        label="Como funciona"
        eyebrow="Troca, catira e volta"
        title="Seu carro entra, o próximo sai. Sem conta escondida."
        intro="A volta é sempre preço do carro escolhido menos o valor do seu, menos a entrada. Se o seu valer mais, a diferença é sua. Veja o passo a passo e faça a conta aqui mesmo."
      >
        <div className="page-hero__actions">
          <Link to="/negociacao" className="btn btn--light btn--block">
            Montar minha negociação
          </Link>
          <Link to="/estoque" className="btn btn--ghost btn--block">
            Escolher no estoque
          </Link>
        </div>
      </PageHero>

      <ProcessSteps steps={settings.steps} />
      <CatiraCalculator vehicles={vehicles} settings={settings} />
      <Highlights items={settings.highlights} />
      <ServiceFaq items={faq} title="Antes de trazer o seu" />
      <CtaBanner id="cta-como-funciona" settings={settings} />
    </>
  )
}
