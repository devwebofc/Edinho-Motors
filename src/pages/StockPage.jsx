import { useCallback, useEffect, useMemo, useState } from 'react'
import VehicleCard from '../components/vehicle/VehicleCard.jsx'
import VehicleArt from '../components/vehicle/VehicleArt.jsx'
import { CompareBar, CompareModal, COMPARE_MAX } from '../components/stock/Compare.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import CountUp from '../components/motion/CountUp.jsx'
import SplitText from '../components/motion/SplitText.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import Icon, { WhatsIcon } from '../components/Icon.jsx'
import { Link, useRouter } from '../lib/router.jsx'
import { useFavorites } from '../lib/favorites.js'
import { getRecentlyViewed } from '../lib/recentlyViewed.js'
import { whatsappLink } from '../config/site.js'
import { brl, effectivePrice } from '../lib/negotiation.js'
import '../components/vehicle/VehicleCard.css'
import './StockPage.css'

const SORTS = {
  recentes: { label: 'Mais recentes', fn: (a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) },
  destaques: { label: 'Destaques primeiro', fn: (a, b) => Number(b.featured) - Number(a.featured) || String(b.addedAt).localeCompare(String(a.addedAt)) },
  'menor-preco': { label: 'Menor preço', fn: (a, b) => (effectivePrice(a) ?? Infinity) - (effectivePrice(b) ?? Infinity) },
  'maior-preco': { label: 'Maior preço', fn: (a, b) => (effectivePrice(b) ?? 0) - (effectivePrice(a) ?? 0) },
  ano: { label: 'Mais novos', fn: (a, b) => b.yearModel - a.yearModel },
  km: { label: 'Menos rodados', fn: (a, b) => a.km - b.km },
}
const PRICE_STEPS = [20000, 30000, 40000, 60000, 80000, 100000, 120000, 160000, 200000, 250000, 350000]
const KM_CAPS = [20000, 40000, 60000, 100000, 150000]
const PAGE = 9

/** Interruptores do painel de filtros: chave na URL → teste no veículo. */
const TOGGLES = [
  { key: 'troca', label: 'Aceita troca', test: (v) => v.acceptsTrade },
  { key: 'promo', label: 'Baixou o preço', test: (v) => v.promoPrice && !v.sobConsulta },
  { key: 'dono', label: 'Único dono', test: (v) => v.singleOwner },
  { key: 'laudo', label: 'Laudo aprovado', test: (v) => v.inspectionOk },
  { key: 'financia', label: 'Aceita financiamento', test: (v) => v.acceptsFinancing !== false },
]

const FILTER_KEYS = ['busca', 'categoria', 'marca', 'de', 'ate', 'ano', 'km', 'cambio', 'combustivel', 'fav', ...TOGGLES.map((t) => t.key)]

const norm = (t) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const kmLabel = (k) => `${Number(k).toLocaleString('pt-BR')} km`

export default function StockPage({ content }) {
  const { vehicles, categories, settings } = content
  const { search, replaceSearch } = useRouter()
  const params = useMemo(() => Object.fromEntries(new URLSearchParams(search)), [search])
  const [text, setText] = useState(params.busca ?? '')
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const [compare, setCompare] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [recent] = useState(getRecentlyViewed)
  const { favorites } = useFavorites()
  const view = params.vista === 'lista' ? 'list' : 'grid'

  useEffect(() => {
    document.title = `Estoque | ${settings.siteName}`
  }, [settings.siteName])

  const set = useCallback((patch) => replaceSearch({ ...Object.fromEntries(new URLSearchParams(window.location.search)), ...patch }), [replaceSearch])

  // busca com atraso para não reescrever a URL a cada tecla
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.busca ?? '') !== text) set({ busca: text })
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  // filtro novo → volta para a primeira "página"
  useEffect(() => setShown(PAGE), [search])

  const stock = useMemo(() => vehicles.filter((v) => v.status !== 'vendido'), [vehicles])
  const count = (fn) => stock.filter(fn).length
  const unique = (key) => [...new Set(stock.map((v) => v[key]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'))
  const brands = unique('brand')
  const transmissions = unique('transmission')
  const fuels = unique('fuel')
  const years = [...new Set(stock.map((v) => v.yearModel))].sort((a, b) => b - a)
  const prices = stock.map(effectivePrice).filter(Boolean)
  const minPrice = prices.length ? Math.min(...prices) : null

  const matches = useCallback(
    (v, skip) => {
      const q = norm(params.busca)
      const price = effectivePrice(v)
      if (skip !== 'busca' && q && !q.split(/\s+/).every((w) => norm(`${v.brand} ${v.model} ${v.version} ${v.yearModel} ${v.color} ${v.fuel} ${v.transmission}`).includes(w))) return false
      if (skip !== 'categoria' && params.categoria && v.category !== params.categoria) return false
      if (skip !== 'marca' && params.marca && v.brand !== params.marca) return false
      if (params.de && (price ?? 0) < Number(params.de)) return false
      if (params.ate && (price ?? Infinity) > Number(params.ate)) return false
      if (params.ano && v.yearModel < Number(params.ano)) return false
      if (params.km && v.km > Number(params.km)) return false
      if (skip !== 'cambio' && params.cambio && v.transmission !== params.cambio) return false
      if (params.combustivel && v.fuel !== params.combustivel) return false
      if (params.fav && !favorites.includes(v.slug)) return false
      return TOGGLES.every((t) => !params[t.key] || t.test(v))
    },
    [params, favorites],
  )

  const results = useMemo(() => stock.filter((v) => matches(v)).sort((SORTS[params.ordem] ?? SORTS.recentes).fn), [stock, matches, params.ordem])
  const visible = results.slice(0, shown)

  // contadores "facetados": quantos sobrariam ao escolher cada opção
  const facet = (skip, test) => stock.filter((v) => matches(v, skip) && test(v)).length

  const active = FILTER_KEYS.filter((k) => params[k])
  const clearAll = () => {
    setText('')
    replaceSearch({ ordem: params.ordem, vista: params.vista })
  }

  // pílulas dos filtros ativos (cada uma remove o seu)
  const category = categories.find((c) => c.slug === params.categoria)
  const pills = [
    params.busca && { key: 'busca', label: `“${params.busca}”`, clear: () => setText('') },
    category && { key: 'categoria', label: category.title },
    params.marca && { key: 'marca', label: params.marca },
    params.de && { key: 'de', label: `A partir de ${brl(Number(params.de))}` },
    params.ate && { key: 'ate', label: `Até ${brl(Number(params.ate))}` },
    params.ano && { key: 'ano', label: `${params.ano} ou mais novo` },
    params.km && { key: 'km', label: `Até ${kmLabel(params.km)}` },
    params.cambio && { key: 'cambio', label: params.cambio },
    params.combustivel && { key: 'combustivel', label: params.combustivel },
    params.fav && { key: 'fav', label: 'Favoritos' },
    ...TOGGLES.filter((t) => params[t.key]).map((t) => ({ key: t.key, label: t.label })),
  ].filter(Boolean)

  // comparação
  const compareList = compare.map((slug) => stock.find((v) => v.slug === slug)).filter(Boolean)
  const toggleCompare = (slug) =>
    setCompare((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : list.length >= COMPARE_MAX ? list : [...list, slug]))
  const removeCompare = (slug) => {
    const next = compare.filter((s) => s !== slug)
    if (next.length < 2) setCompareOpen(false)
    setCompare(next)
  }
  const closeCompare = useCallback(() => setCompareOpen(false), [])

  const recentVehicles = recent
    .map((slug) => stock.find((v) => v.slug === slug))
    .filter(Boolean)
    .slice(0, 4)

  // "me avisa quando chegar": descreve a busca para o vendedor
  const wishMessage = `${settings.catchphrases?.hello ?? 'Olá'}! Procuro ${pills.length ? pills.map((p) => p.label.replace(/[“”]/g, '')).join(', ') : 'um veículo'} e não achei no estoque. Me avisa quando chegar?`

  const select = (key, label, options, format = (o) => o, all = 'Todos') => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      <select id={`f-${key}`} className="select" value={params[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {format(o)}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <>
      {/* ---------- Abertura: título, busca grande e números do estoque ---------- */}
      <section className="stock-hero section--dark" aria-labelledby="stock-title">
        <div className="container">
          <Reveal as="nav" className="crumbs" aria-label="Você está em" variant="fade">
            <ol>
              <li>
                <Link to="/">Início</Link>
              </li>
              <li aria-current="page">Estoque</li>
            </ol>
          </Reveal>

          <div className="stock-hero__grid">
            <div>
              <Reveal as="p" className="meta" variant="fade">
                Pronta entrega · {settings.catchphrases?.callZap ?? 'aceitamos troca'}
              </Reveal>
              <SplitText as="h1" id="stock-title" className="stock-hero__title display" text="Estoque" mode="chars" />
            </div>
            <dl className="stock-hero__stats">
              <div>
                <dt>veículos disponíveis</dt>
                <dd>
                  <CountUp as="span" className="display" text={String(stock.length)} />
                </dd>
              </div>
              <div>
                <dt>aceitam o seu na troca</dt>
                <dd>
                  <CountUp as="span" className="display" text={String(count((v) => v.acceptsTrade))} />
                </dd>
              </div>
              {minPrice && (
                <div>
                  <dt>a partir de</dt>
                  <dd className="display num">{brl(minPrice)}</dd>
                </div>
              )}
            </dl>
          </div>

          <Reveal as="form" className="stock-hero__search" role="search" delay={0.2} onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="f-busca" className="visually-hidden">
              Buscar no estoque
            </label>
            <Icon name="search" />
            <input
              id="f-busca"
              type="search"
              placeholder="Busque por modelo, marca, ano ou cor. Ex.: Corolla 2019"
              value={text}
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
            />
            {text && (
              <button type="button" className="stock-hero__clear" onClick={() => setText('')} aria-label="Limpar busca">
                <Icon name="close" />
              </button>
            )}
          </Reveal>

          <div className="stock-cats" role="group" aria-label="Tipo de veículo">
            <button type="button" className="stock-cats__item" aria-pressed={!params.categoria} onClick={() => set({ categoria: '' })}>
              <span className="stock-cats__art stock-cats__art--all">
                <Icon name="grid" />
              </span>
              <span className="stock-cats__label">
                Todos <span className="num">{facet('categoria', () => true)}</span>
              </span>
            </button>
            {categories.map((c) => {
              const n = facet('categoria', (v) => v.category === c.slug)
              return (
                <button
                  type="button"
                  key={c.slug}
                  className="stock-cats__item"
                  aria-pressed={params.categoria === c.slug}
                  disabled={!n && params.categoria !== c.slug}
                  onClick={() => set({ categoria: params.categoria === c.slug ? '' : c.slug })}
                >
                  <span className="stock-cats__art">
                    <VehicleArt category={c.slug} color="Prata" tone="dark" />
                  </span>
                  <span className="stock-cats__label">
                    {c.title} <span className="num">{n}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="stock section" aria-label="Veículos do estoque">
        <div className="container">
          <div className="stock__layout">
            {/* ---------- Filtros ---------- */}
            <aside className={`stock__filters ${open ? 'is-open' : ''}`} aria-label="Filtros">
              <div className="stock__filters-head">
                <p className="display">Filtros</p>
                {active.length > 0 && (
                  <button type="button" className="stock__reset" onClick={clearAll}>
                    Limpar ({active.length})
                  </button>
                )}
                <button type="button" className="stock__close" onClick={() => setOpen(false)} aria-label="Fechar filtros">
                  <Icon name="close" />
                </button>
              </div>

              <button
                type="button"
                className={`stock__fav ${params.fav ? 'is-on' : ''}`}
                aria-pressed={Boolean(params.fav)}
                onClick={() => set({ fav: params.fav ? '' : '1' })}
              >
                <Icon name="heart" />
                <span>Meus favoritos</span>
                <span className="num">{favorites.filter((s) => stock.some((v) => v.slug === s)).length}</span>
              </button>

              {select('marca', 'Marca', brands, (b) => `${b} (${facet('marca', (v) => v.brand === b)})`, 'Todas as marcas')}

              <fieldset className="stock__group">
                <legend>Preço</legend>
                <div className="stock__pair">
                  <select aria-label="Preço mínimo" className="select" value={params.de ?? ''} onChange={(e) => set({ de: e.target.value })}>
                    <option value="">De</option>
                    {PRICE_STEPS.filter((p) => !params.ate || p < Number(params.ate)).map((p) => (
                      <option key={p} value={p}>
                        {brl(p)}
                      </option>
                    ))}
                  </select>
                  <select aria-label="Preço máximo" className="select" value={params.ate ?? ''} onChange={(e) => set({ ate: e.target.value })}>
                    <option value="">Até</option>
                    {PRICE_STEPS.filter((p) => !params.de || p > Number(params.de)).map((p) => (
                      <option key={p} value={p}>
                        {brl(p)}
                      </option>
                    ))}
                  </select>
                </div>
              </fieldset>

              {select('ano', 'Ano a partir de', years, (y) => y, 'Qualquer ano')}
              {select('km', 'Quilometragem até', KM_CAPS, kmLabel, 'Qualquer km')}

              <fieldset className="stock__group">
                <legend>Câmbio</legend>
                <div className="options">
                  {['', ...transmissions].map((t) => (
                    <label key={t || 'todos'} className="option">
                      <input type="radio" name="cambio" checked={(params.cambio ?? '') === t} onChange={() => set({ cambio: t })} />
                      {t || 'Todos'}
                      {t && <span className="option__count num">{facet('cambio', (v) => v.transmission === t)}</span>}
                    </label>
                  ))}
                </div>
              </fieldset>

              {select('combustivel', 'Combustível', fuels)}

              <fieldset className="stock__group">
                <legend>Condições</legend>
                <div className="stock__toggles">
                  {TOGGLES.map((t) => (
                    <label key={t.key} className="stock__toggle">
                      <input type="checkbox" checked={Boolean(params[t.key])} onChange={(e) => set({ [t.key]: e.target.checked ? '1' : '' })} />
                      <span>{t.label}</span>
                      <span className="num">{count(t.test)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <button type="button" className="btn btn--dark btn--block stock__apply" onClick={() => setOpen(false)}>
                Ver {results.length} {results.length === 1 ? 'veículo' : 'veículos'}
              </button>
            </aside>

            {/* ---------- Resultados ---------- */}
            <div className="stock__results">
              <div className="stock__toolbar">
                <button type="button" className="btn btn--ghost stock__open" onClick={() => setOpen(true)}>
                  <Icon name="filter" /> Filtros {active.length > 0 && <span className="stock__badge num">{active.length}</span>}
                </button>
                <p className="stock__count" aria-live="polite">
                  <strong className="num">{results.length}</strong> {results.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}
                </p>
                <div className="stock__tools">
                  <label className="stock__sort">
                    <span>Ordenar</span>
                    <select className="select" value={params.ordem ?? 'recentes'} onChange={(e) => set({ ordem: e.target.value })}>
                      {Object.entries(SORTS).map(([k, s]) => (
                        <option key={k} value={k}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="stock__view" role="group" aria-label="Modo de exibição">
                    <button type="button" aria-pressed={view === 'grid'} onClick={() => set({ vista: '' })} aria-label="Ver em grade">
                      <Icon name="grid" />
                    </button>
                    <button type="button" aria-pressed={view === 'list'} onClick={() => set({ vista: 'lista' })} aria-label="Ver em lista">
                      <Icon name="list" />
                    </button>
                  </div>
                </div>
              </div>

              {pills.length > 0 && (
                <ul className="stock__pills" aria-label="Filtros ativos">
                  {pills.map((p) => (
                    <li key={p.key}>
                      <button type="button" className="stock__pill" onClick={() => (p.clear ? p.clear() : set({ [p.key]: '' }))}>
                        {p.label} <Icon name="close" />
                        <span className="visually-hidden">(remover filtro)</span>
                      </button>
                    </li>
                  ))}
                  {pills.length > 1 && (
                    <li>
                      <button type="button" className="stock__pill-clear" onClick={clearAll}>
                        Limpar tudo
                      </button>
                    </li>
                  )}
                </ul>
              )}

              {results.length ? (
                <>
                  <div className={`v-grid ${view === 'list' ? 'v-grid--list' : ''}`} key={`${search}-${view}`}>
                    {visible.map((v, i) => (
                      <VehicleCard
                        key={v.slug}
                        vehicle={v}
                        view={view}
                        delay={Math.min(i % PAGE, 5) * 0.05}
                        financing={settings.financing}
                        whatsapp={settings.whatsapp}
                        priority={i < 3}
                        compare={{
                          checked: compare.includes(v.slug),
                          disabled: compare.length >= COMPARE_MAX,
                          onToggle: toggleCompare,
                        }}
                      />
                    ))}
                  </div>

                  <div className="stock__more">
                    <p className="meta">
                      Mostrando {visible.length} de {results.length}
                    </p>
                    <span className="stock__progress" aria-hidden="true">
                      <span style={{ width: `${(visible.length / results.length) * 100}%` }} />
                    </span>
                    {visible.length < results.length && (
                      <button type="button" className="btn btn--ghost" onClick={() => setShown((n) => n + PAGE)}>
                        Mostrar mais {Math.min(PAGE, results.length - visible.length)}
                      </button>
                    )}
                  </div>

                  {settings.financing && (
                    <p className="stock__note">
                      * Parcela simulada com {Math.round(settings.financing.minDownPct * 100)}% de entrada em {settings.financing.defaultTerm}× e taxa de{' '}
                      {(settings.financing.monthlyRate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% a.m. {settings.financing.disclaimer}
                    </p>
                  )}
                </>
              ) : (
                <div className="stock__empty">
                  <span className="stock__empty-icon">
                    <Icon name={params.fav ? 'heart' : 'bell'} />
                  </span>
                  <p className="display">{params.fav ? 'Você ainda não salvou favoritos.' : 'Nenhum veículo com esses filtros.'}</p>
                  <p>
                    {params.fav
                      ? 'Toque no coração dos carros que te interessam para juntar tudo aqui e comparar depois.'
                      : 'O estoque gira rápido. Diga o que procura e o Edinho avisa quando entrar, ou traga o seu para a gente encontrar na catira.'}
                  </p>
                  <div className="stock__empty-actions">
                    <button type="button" className="btn btn--ghost" onClick={clearAll}>
                      Limpar filtros
                    </button>
                    {!params.fav && (
                      <a href={whatsappLink(wishMessage, settings.whatsapp)} className="btn btn--accent" target="_blank" rel="noreferrer">
                        <WhatsIcon /> Me avisa quando chegar
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Vistos por último ---------- */}
      {recentVehicles.length > 0 && (
        <section className="stock-recent section" aria-labelledby="recent-title">
          <div className="container">
            <header className="stock-recent__head">
              <p className="meta">Seu histórico</p>
              <h2 id="recent-title" className="display">
                Vistos por último
              </h2>
            </header>
            <div className="v-grid v-grid--4">
              {recentVehicles.map((v, i) => (
                <VehicleCard key={v.slug} vehicle={v} delay={i * 0.05} financing={settings.financing} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner id="cta-estoque" title="Não achou? A gente busca na catira." settings={settings} />

      <CompareBar vehicles={compareList} onRemove={removeCompare} onClear={() => setCompare([])} onOpen={() => setCompareOpen(true)} />
      <CompareModal vehicles={compareList} open={compareOpen} onClose={closeCompare} onRemove={removeCompare} settings={settings} />
    </>
  )
}
