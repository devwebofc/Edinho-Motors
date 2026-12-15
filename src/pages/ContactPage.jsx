import { useEffect, useState } from 'react'
import PageHero from '../components/PageHero.jsx'
import Icon, { WhatsIcon } from '../components/Icon.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import { Link } from '../lib/router.jsx'
import { whatsappLink } from '../config/site.js'
import './ContactPage.css'

const SUBJECTS = [
  'Quero comprar um veículo',
  'Quero trocar o meu (catira)',
  'Quero vender o meu',
  'Financiamento',
  'Documentação / transferência',
  'Outro assunto',
]

/** /contato — todos os canais da loja e uma mensagem pronta para o WhatsApp. */
export default function ContactPage({ content }) {
  const { settings } = content
  const { address, social } = settings
  const hello = settings.catchphrases?.hello ?? 'Olá'
  const [form, setForm] = useState({ name: '', subject: SUBJECTS[0], message: '' })

  useEffect(() => {
    document.title = `Contato | ${settings.siteName}`
  }, [settings.siteName])

  const whats = whatsappLink(`${hello}! Vim pelo site da ${settings.siteName}.`, settings.whatsapp)
  const phoneDigits = String(settings.phoneDisplay ?? '').replace(/\D/g, '')

  const send = (e) => {
    e.preventDefault()
    const lines = [
      `${hello}! ${form.name ? `Aqui é ${form.name.trim()}. ` : ''}Vim pelo site.`,
      `Assunto: ${form.subject}`,
      form.message.trim(),
    ].filter(Boolean)
    window.open(whatsappLink(lines.join('\n'), settings.whatsapp), '_blank', 'noopener')
  }

  const channels = [
    { icon: 'whats', label: 'WhatsApp', value: settings.phoneDisplay, href: whats, note: 'Resposta mais rápida', external: true },
    { icon: 'phone', label: 'Telefone', value: settings.phoneDisplay, href: phoneDigits ? `tel:+55${phoneDigits}` : null },
    { icon: 'doc', label: 'E-mail', value: settings.email, href: `mailto:${settings.email}` },
    {
      icon: 'pin',
      label: 'Endereço',
      value: `${address?.street ?? ''} · ${address?.city ?? ''}/${address?.state ?? ''}`,
      href: address?.mapsUrl,
      note: 'Abrir no mapa',
      external: true,
    },
    { icon: 'clock', label: 'Horário', value: settings.hours },
  ]
  const socials = [
    ['Instagram', social?.instagram],
    ['TikTok', social?.tiktok],
    ['Threads', social?.threads],
  ].filter(([, url]) => url)

  return (
    <>
      <PageHero
        id="contato"
        label="Contato"
        eyebrow={settings.catchphrases?.callZap ?? 'Fale com a gente'}
        title="Chama no zap, bb."
        intro="Mande o modelo que você procura ou os dados do seu carro. A gente responde com a referência FIPE e a conta da volta."
      >
        <div className="page-hero__actions">
          <a href={whats} className="btn btn--light btn--block" target="_blank" rel="noreferrer">
            <WhatsIcon /> Abrir o WhatsApp
          </a>
          <Link to="/negociacao" className="btn btn--ghost btn--block">
            Avaliar meu carro na troca
          </Link>
        </div>
      </PageHero>

      <section className="section" aria-label="Canais de atendimento">
        <div className="container contact__grid">
          <ul className="contact__channels">
            {channels.map((c, i) => {
              const Tag = c.href ? 'a' : 'div'
              const ext = c.external ? { target: '_blank', rel: 'noreferrer' } : {}
              return (
                <Reveal as="li" key={c.label} delay={i * 0.05}>
                  <Tag className="contact__channel" {...(c.href ? { href: c.href, ...ext } : {})}>
                    <span className="contact__icon">{c.icon === 'whats' ? <WhatsIcon /> : <Icon name={c.icon} />}</span>
                    <span className="contact__body">
                      <span className="meta">{c.label}</span>
                      <strong>{c.value}</strong>
                      {c.note && <small>{c.note} →</small>}
                    </span>
                  </Tag>
                </Reveal>
              )
            })}
            {socials.length > 0 && (
              <Reveal as="li" delay={0.3}>
                <div className="contact__channel">
                  <span className="contact__icon">
                    <Icon name="play" />
                  </span>
                  <span className="contact__body">
                    <span className="meta">Redes</span>
                    <span className="contact__social">
                      {socials.map(([label, url]) => (
                        <a key={label} href={url} target="_blank" rel="noreferrer" className="chip">
                          {label}
                        </a>
                      ))}
                    </span>
                  </span>
                </div>
              </Reveal>
            )}
          </ul>

          <Reveal as="form" className="contact__form" onSubmit={send} delay={0.1}>
            <p className="meta">Mensagem rápida</p>
            <h2 className="contact__form-title display">Escreva aqui, a gente lê no zap.</h2>
            <div className="field">
              <label htmlFor="c-name">Seu nome</label>
              <input
                id="c-name"
                className="input"
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="c-subject">Assunto</label>
              <select id="c-subject" className="select" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="c-msg">Mensagem</label>
              <textarea
                id="c-msg"
                className="input contact__textarea"
                rows={4}
                placeholder="Ex.: procuro um SUV automático até R$ 100 mil e tenho um Onix 2019 pra troca."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn--accent btn--block">
              <WhatsIcon /> Enviar pelo WhatsApp
            </button>
            <p className="field__hint">Abre o WhatsApp com a mensagem pronta. Nada é enviado sem você confirmar.</p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
