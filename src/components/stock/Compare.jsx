import { useCallback } from 'react'
import VehiclePhoto from '../vehicle/VehiclePhoto.jsx'
import { vehicleBadges } from '../vehicle/VehicleBadges.jsx'
import { cardInstallment } from '../vehicle/VehicleCard.jsx'
import Icon, { WhatsIcon } from '../Icon.jsx'
import { Link } from '../../lib/router.jsx'
import { useBodyLock } from '../../hooks/useBodyLock.js'
import { whatsappLink } from '../../config/site.js'
import { brl, effectivePrice, formatKm, priceLabel, vehicleTitle } from '../../lib/negotiation.js'
import './Compare.css'

export const COMPARE_MAX = 3

/** Barra fixa com os veículos escolhidos para comparar. */
export function CompareBar({ vehicles, onRemove, onClear, onOpen }) {
  if (!vehicles.length) return null
  return (
    <div className="cmp-bar" role="region" aria-label="Comparação de veículos">
      <div className="container cmp-bar__inner">
        <ul className="cmp-bar__list">
          {vehicles.map((v) => (
            <li key={v.slug} className="cmp-bar__item">
              <VehiclePhoto vehicle={v} className="cmp-bar__thumb" width={200} reveal={false} />
              <span className="cmp-bar__name">
                {v.model} <small className="num">{v.yearModel}</small>
              </span>
              <button type="button" className="cmp-bar__remove" onClick={() => onRemove(v.slug)} aria-label={`Tirar ${vehicleTitle(v)} da comparação`}>
                <Icon name="close" />
              </button>
            </li>
          ))}
          {Array.from({ length: COMPARE_MAX - vehicles.length }, (_, i) => (
            <li key={`empty-${i}`} className="cmp-bar__item is-empty" aria-hidden="true">
              <Icon name="plus" />
              <span>Escolha mais um</span>
            </li>
          ))}
        </ul>
        <div className="cmp-bar__actions">
          <button type="button" className="cmp-bar__clear" onClick={onClear}>
            Limpar
          </button>
          <button type="button" className="btn btn--light" onClick={onOpen} disabled={vehicles.length < 2}>
            <Icon name="compare" /> Comparar {vehicles.length}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Tabela lado a lado: o melhor valor de cada linha numérica fica destacado. */
export function CompareModal({ vehicles, open, onClose, onRemove, settings }) {
  const close = useCallback(() => onClose(), [onClose])
  useBodyLock(open, close)
  if (!open || vehicles.length < 2) return null

  const best = (fn, mode) => {
    const values = vehicles.map(fn).filter((x) => x != null)
    if (!values.length) return null
    return mode === 'min' ? Math.min(...values) : Math.max(...values)
  }
  const minPrice = best(effectivePrice, 'min')
  const minKm = best((v) => v.km, 'min')
  const maxYear = best((v) => v.yearModel, 'max')

  const rows = [
    { label: 'Preço', render: (v) => priceLabel(v), win: (v) => effectivePrice(v) != null && effectivePrice(v) === minPrice },
    {
      label: 'Parcela*',
      render: (v) => {
        const p = cardInstallment(v, settings.financing)
        return p ? `${p.term}× ${brl(p.value)}` : '—'
      },
    },
    { label: 'Ano', render: (v) => `${v.yearFab}/${v.yearModel}`, win: (v) => v.yearModel === maxYear },
    { label: 'Km', render: (v) => formatKm(v.km), win: (v) => v.km === minKm },
    { label: 'Câmbio', render: (v) => v.transmission },
    { label: 'Combustível', render: (v) => v.fuel },
    { label: 'Motor', render: (v) => v.engine ?? '—' },
    { label: 'Cor', render: (v) => v.color },
    { label: 'Portas', render: (v) => v.doors ?? '—' },
    { label: 'Aceita troca', render: (v) => (v.acceptsTrade ? 'Sim' : 'Não') },
    {
      label: 'Procedência',
      render: (v) => {
        const list = vehicleBadges(v).filter((b) => b.cls === 'badge--ok')
        return list.length ? list.map((b) => b.label).join(' · ') : '—'
      },
    },
  ]

  const titles = vehicles.map((v) => vehicleTitle(v)).join(', ')

  return (
    <div className="cmp-modal" role="dialog" aria-modal="true" aria-labelledby="cmp-title">
      <button type="button" className="cmp-modal__overlay" tabIndex={-1} aria-label="Fechar comparação" onClick={onClose} />
      <div className="cmp-modal__panel">
        <header className="cmp-modal__head">
          <div>
            <p className="meta">Lado a lado</p>
            <h2 id="cmp-title" className="display">
              Comparando {vehicles.length} veículos
            </h2>
          </div>
          <button type="button" className="cmp-modal__close" onClick={onClose} aria-label="Fechar comparação" autoFocus>
            <Icon name="close" />
          </button>
        </header>

        <div className="cmp-modal__scroll">
          <table className="cmp-table" style={{ '--cols': vehicles.length }}>
            <thead>
              <tr>
                <th scope="col" className="visually-hidden">
                  Item
                </th>
                {vehicles.map((v) => (
                  <th key={v.slug} scope="col">
                    <VehiclePhoto vehicle={v} className="cmp-table__photo" width={500} reveal={false} />
                    <span className="meta">{v.brand}</span>
                    <Link to={`/estoque/${v.slug}`} className="cmp-table__name display" onClick={onClose}>
                      {v.model} <small>{v.version}</small>
                    </Link>
                    <button type="button" className="cmp-table__remove" onClick={() => onRemove(v.slug)}>
                      Remover
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="meta">
                    {row.label}
                  </th>
                  {vehicles.map((v) => (
                    <td key={v.slug} className={row.win?.(v) ? 'is-best' : undefined}>
                      {row.render(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="cmp-modal__foot">
          <p className="field__hint">
            * Simulação com {Math.round(settings.financing.minDownPct * 100)}% de entrada e {(settings.financing.monthlyRate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% a.m.
            Destaque = melhor da linha.
          </p>
          <a
            href={whatsappLink(`Fala, Edinho! Tô em dúvida entre: ${titles}. Qual você indica pra mim?`, settings.whatsapp)}
            className="btn btn--accent"
            target="_blank"
            rel="noreferrer"
          >
            <WhatsIcon /> Pedir a opinião do Edinho
          </a>
        </footer>
      </div>
    </div>
  )
}
