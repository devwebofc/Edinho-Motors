import { useEffect } from 'react'
import Hero from '../components/home/Hero.jsx'
import StockPreview from '../components/home/StockPreview.jsx'
import Highlights from '../components/home/Highlights.jsx'
import HomeDirectory from '../components/home/HomeDirectory.jsx'
import CtaBanner from '../components/CtaBanner.jsx'
import '../components/vehicle/VehicleCard.css'

/*
 * Home enxuta: apresentação, números, vitrine do estoque e atalhos.
 * Cada assunto tem a sua página: /estoque, /servicos, /vendidos, /como-funciona, /o-edinho e /contato.
 */
export default function HomePage({ content }) {
  const { settings, vehicles, categories, sold, services } = content

  useEffect(() => {
    document.title = `${settings.siteName} | Compra, venda e troca de veículos`
  }, [settings.siteName])

  return (
    <>
      <Hero settings={settings} vehicles={vehicles} categories={categories} />
      <Highlights items={settings.highlights} />
      <StockPreview vehicles={vehicles} settings={settings} limit={6} />
      <HomeDirectory settings={settings} services={services} sold={sold} />
      <CtaBanner settings={settings} />
    </>
  )
}
