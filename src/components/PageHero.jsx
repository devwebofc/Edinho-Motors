import SplitText from './motion/SplitText.jsx'
import Reveal from './motion/Reveal.jsx'
import { Link } from '../lib/router.jsx'
import './PageHero.css'

/**
 * Abertura das páginas internas: faixa preta (o fundo da logo), trilha de navegação,
 * rótulo, título grande e texto de apoio. `children` entra à direita (ou abaixo no celular).
 */
export default function PageHero({ id, label, eyebrow, title, intro, crumbs = [], children, wide = false }) {
  const titleId = `${id}-title`
  return (
    <section className={`page-hero section--dark ${wide ? 'page-hero--wide' : ''}`.trim()} aria-labelledby={titleId}>
      <div className="container">
        <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
          <ol>
            <li>
              <Link to="/">Início</Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.label}>
                <Link to={c.to}>{c.label}</Link>
              </li>
            ))}
            <li aria-current="page">{label ?? title}</li>
          </ol>
        </Reveal>
        <div className="page-hero__grid">
          <div className="page-hero__text">
            {eyebrow && (
              <Reveal as="p" className="meta" variant="fade">
                {eyebrow}
              </Reveal>
            )}
            <SplitText as="h1" id={titleId} className="page-hero__title display" text={title} />
            {intro && (
              <Reveal as="p" className="page-hero__intro" delay={0.2}>
                {intro}
              </Reveal>
            )}
          </div>
          {children && (
            <Reveal className="page-hero__aside" delay={0.3}>
              {children}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
