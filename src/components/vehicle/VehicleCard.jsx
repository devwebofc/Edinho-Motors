import VehiclePhoto from './VehiclePhoto.jsx'
import { vehicleBadges } from './VehicleBadges.jsx'
import Reveal from '../motion/Reveal.jsx'
import Icon, { WhatsIcon } from '../Icon.jsx'
import { Link } from '../../lib/router.jsx'
import { useNegotiation } from '../../context/NegotiationContext.jsx'
import { useFavorites } from '../../lib/favorites.js'
import { whatsappLink } from '../../config/site.js'
import { formatKm, priceLabel, brl, vehicleTitle, effectivePrice, installment } from '../../lib/negotiation.js'
import './VehicleCard.css'

/** Parcela de referência: entrada mínima sugerida e prazo padrão do simulador. */
export function cardInstallment(vehicle, financing) {
  const price = effectivePrice(vehicle)
  if (!price || !financing || vehicle.acceptsFinancing === false) return null
  const financed = price * (1 - financing.minDownPct)
  return { term: financing.defaultTerm, value: installment(financed, financing.monthlyRate, financing.defaultTerm) }
}

/**
 * Card do veículo.
 * - view="grid" (padrão) ou "list" (linha larga com mais ficha e selos)
 * - financing: mostra "ou 48× de R$ …" (simulação com a entrada mínima)
 * - compare: { checked, disabled, onToggle } liga a caixa "Comparar"
 * - whatsapp: número para o atalho "Te serve? Chama no zap"
 */
export default function VehicleCard({ vehicle, delay = 0, view = 'grid', financing, compare, whatsapp, priority = false }) {
  const { chooseVehicle, vehicleSlug } = useNegotiation()
  const { isFavorite, toggle } = useFavorites()
  const href = `/estoque/${vehicle.slug}`
  const title = vehicleTitle(vehicle)
  const inDeal = vehicleSlug === vehicle.slug
  const sold = vehicle.status === 'vendido'
  const reserved = vehicle.status === 'reservado'
  const promo = vehicle.promoPrice && !vehicle.sobConsulta
  const fav = isFavorite(vehicle.slug)
  const parcel = !sold ? cardInstallment(vehicle, financing) : null
  const list = view === 'list'

  let flag = null
  if (sold) flag = { cls: '', label: 'Vendido' }
  else if (inDeal) flag = { cls: 'is-deal', label: '✓ Na sua negociação' }
  else if (reserved) flag = { cls: 'is-reserved', label: 'Reservado' }
  else if (vehicle.acceptsTrade) flag = { cls: 'is-trade', label: 'Aceita troca' }

  const tags = []
  if (promo) tags.push({ key: 'promo', label: 'Baixou o preço', cls: 'is-strong' })
  if (reserved) tags.push({ key: 'res', label: 'Reservado', cls: 'is-warn' })
  if (!list && vehicle.singleOwner) tags.push({ key: 'dono', label: 'Único dono' })
  const photos = vehicle.images?.length ?? 0
  const badges = list ? vehicleBadges(vehicle).filter((b) => !['res', 'sold', 'promo', 'troca'].includes(b.key)).slice(0, 4) : []

  return (
    <Reveal as="article" className={`v-card ${list ? 'v-card--list' : ''} ${sold ? 'is-sold' : ''}`} delay={delay}>
      <div className="v-card__media-wrap">
        <Link to={href} className="v-card__media" tabIndex={-1} aria-hidden="true">
          <VehiclePhoto vehicle={vehicle} className="v-card__photo" width={900} priority={priority} />
        </Link>
        {tags.length > 0 && (
          <ul className="v-card__tags" aria-label="Destaques">
            {tags.map((t) => (
              <li key={t.key} className={`v-card__tag ${t.cls ?? ''}`.trim()}>
                {t.label}
              </li>
            ))}
          </ul>
        )}
        {photos > 1 && (
          <span className="v-card__photos num" aria-label={`${photos} fotos`}>
            {photos} fotos
          </span>
        )}
        <button
          type="button"
          className={`v-card__fav ${fav ? 'is-on' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? `Tirar ${title} dos favoritos` : `Salvar ${title} nos favoritos`}
          onClick={() => toggle(vehicle.slug)}
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="v-card__body">
        <div className="v-card__meta meta">
          <span>{vehicle.brand}</span>
          {flag && <span className={`v-card__flag ${flag.cls}`}>{flag.label}</span>}
        </div>

        <h3 className="v-card__title display">
          <Link to={href}>
            {vehicle.model} <span className="v-card__version">{vehicle.version}</span>
          </Link>
        </h3>

        <dl className="v-card__specs" aria-label="Ficha resumida">
          <div>
            <dt className="meta">Ano</dt>
            <dd className="num">
              {vehicle.yearFab}/{vehicle.yearModel}
            </dd>
          </div>
          <div>
            <dt className="meta">Km</dt>
            <dd className="num">{formatKm(vehicle.km).replace(/\s?km$/i, '')}</dd>
          </div>
          <div>
            <dt className="meta">Câmbio</dt>
            <dd>{vehicle.transmission}</dd>
          </div>
          {list && (
            <>
              <div>
                <dt className="meta">Combustível</dt>
                <dd>{vehicle.fuel}</dd>
              </div>
              <div>
                <dt className="meta">Cor</dt>
                <dd>{vehicle.color}</dd>
              </div>
            </>
          )}
        </dl>

        {badges.length > 0 && (
          <ul className="v-card__badges">
            {badges.map((b) => (
              <li key={b.key} className={`badge ${b.cls}`.trim()}>
                {b.label}
              </li>
            ))}
          </ul>
        )}

        <div className="v-card__foot">
          <div className="v-card__price">
            <p>
              {promo && <s className="num">{brl(vehicle.price)}</s>}
              <strong className="num">{priceLabel(vehicle)}</strong>
            </p>
            {parcel && (
              <p className="v-card__parcel">
                ou <span className="num">{parcel.term}× {brl(parcel.value)}</span>
                <sup aria-label="simulação">*</sup>
              </p>
            )}
          </div>
          {!sold && (
            <div className="v-card__actions">
              {whatsapp && (
                <a
                  href={whatsappLink(`Te serve? Vi no site o ${title} (${priceLabel(vehicle)}) e quero saber mais.`, whatsapp)}
                  className="v-card__zap"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Perguntar sobre o ${title} no WhatsApp`}
                >
                  <WhatsIcon />
                </a>
              )}
              <button
                type="button"
                className={`v-card__deal ${inDeal ? 'is-on' : ''}`}
                onClick={() => chooseVehicle(vehicle.slug, title, { go: inDeal })}
                aria-label={inDeal ? `Ver a conta da ${title}` : `Negociar ${title}`}
              >
                {inDeal ? 'Ver conta →' : 'Negociar →'}
              </button>
            </div>
          )}
        </div>

        {compare && !sold && (
          <label className={`v-card__compare ${compare.disabled && !compare.checked ? 'is-disabled' : ''}`}>
            <input
              type="checkbox"
              checked={compare.checked}
              disabled={compare.disabled && !compare.checked}
              onChange={() => compare.onToggle(vehicle.slug)}
            />
            <span>{compare.checked ? 'Na comparação' : 'Comparar'}</span>
          </label>
        )}
      </div>
    </Reveal>
  )
}
