import { useEffect } from 'react'
import PageHero from '../components/PageHero.jsx'
import Media from '../components/Media.jsx'
import Influencer from '../components/home/Influencer.jsx'
import Highlights from '../components/home/Highlights.jsx'
import Testimonials from '../components/home/Testimonials.jsx'
import SoldTeaser from '../components/home/SoldTeaser.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { WhatsIcon } from '../components/Icon.jsx'
import { whatsappLink } from '../config/site.js'
import './AboutPage.css'

/** /o-edinho — quem está por trás da loja, os números, o Instagram e quem já negociou. */
export default function AboutPage({ content }) {
  const { settings, testimonials, sold } = content
  const info = settings.influencer
  const cp = settings.catchphrases ?? {}

  useEffect(() => {
    document.title = `O Edinho | ${settings.siteName}`
  }, [settings.siteName])

  return (
    <>
      <PageHero id="o-edinho" label="O Edinho" eyebrow={info.role} title={info.title} intro={info.bio}>
        <figure className="about-portrait">
          <Media image={info.portrait} alt={`${info.name}, ${info.role}`} className="about-portrait__img" width={900} priority />
          <figcaption>
            <span className="about-portrait__name display">{info.name}</span>
            <span className="meta">{settings.siteName}</span>
          </figcaption>
        </figure>
      </PageHero>

      <section className="about-quote section" aria-label="O jeito do Edinho">
        <div className="container about-quote__grid">
          {cp.onScreen && (
            <Reveal as="blockquote" className="about-quote__text">
              <p className="display">“{cp.onScreen}”</p>
              <footer className="meta">Bordão do {info.name} · em todo vídeo</footer>
            </Reveal>
          )}
          <div className="about-quote__side">
            <Reveal as="dl" className="about-quote__stats" delay={0.1}>
              {info.stats.map((s) => (
                <div key={s.label}>
                  <dt className="meta">{s.label}</dt>
                  <dd className="display">{s.value}</dd>
                </div>
              ))}
            </Reveal>
            <Reveal delay={0.2}>
              <a
                href={whatsappLink(`${cp.hello ?? 'Olá'}, Edinho! Vim pela sua página no site.`, settings.whatsapp)}
                className="btn btn--accent"
                target="_blank"
                rel="noreferrer"
              >
                <WhatsIcon /> Mandar um “{(cp.hello ?? 'olá').toLowerCase()}” pro Edinho
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      <Influencer settings={settings} bio={false} />
      <Highlights items={settings.highlights} />
      <Testimonials testimonials={testimonials} />
      <SoldTeaser sold={sold} />
      <CtaBanner id="cta-edinho" settings={settings} />
    </>
  )
}
