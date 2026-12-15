import { imageUrl } from '../lib/sanityConfig.js'

/*
 * Logo oficial da Edinho Motors (silhueta do carro + "Edinho Motors" em script).
 * Duas versões com fundo transparente em /public/img:
 *   tone="light" → logo branca, para fundos pretos (header, rodapé, hero)
 *   tone="dark"  → logo preta, para fundos claros
 * Se um logo for cadastrado no Sanity, ele tem prioridade.
 */
export default function Logo({ image, name = 'Edinho Motors', tone = 'light', className = '' }) {
  const custom = imageUrl(image, { width: 360 })
  const src = custom ?? (tone === 'light' ? '/img/logo-white.png' : '/img/logo-black.png')
  return <img src={src} alt={name} className={`logo-img ${className}`.trim()} width="900" height="273" decoding="async" />
}
