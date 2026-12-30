import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { setPageSeo } from '../utils/seo'

// As páginas legadas permanecem no banco e no painel administrativo,
// mas não são mais oferecidas ao público.
export function ProjectPage() {
  useEffect(() => setPageSeo('Produtos Essenciais | C2T Tecnologia', 'Conheça os sistemas Agenda Essencial e Gestão de Projetos Essencial.'), [])
  return <main className="not-found"><div className="container">
    <span className="eyebrow">Produtos Essenciais</span>
    <h1>Conheça nossos sistemas Essenciais.</h1>
    <p>Nosso catálogo público agora apresenta a Agenda Essencial e o Gestão de Projetos Essencial.</p>
    <Link to="/projetos" className="button button-primary">Ver produtos Essenciais</Link>
  </div></main>
}
