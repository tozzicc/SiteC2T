import { ArrowUpRight, CalendarDays, FolderKanban, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'

const products = [
  { title: 'Agenda Essencial', category: 'Agendamento online', description: 'Agenda, clientes e serviços organizados em um só lugar.', path: '/agenda-essencial', icon: CalendarDays, demo: 'https://agenda-essencial-demo.vercel.app/' },
  { title: 'Gestão de Projetos Essencial', category: 'Gestão de projetos', description: 'Projetos, tarefas, prazos e equipes com acompanhamento centralizado.', path: '/gestao-projetos-essencial', icon: FolderKanban, demo: 'https://gestao-projetos-essencial.vercel.app/demo' },
]

export function Projects() {
  return <section id="projetos" className="section projects-section">
    <div className="container">
      <div className="heading-row">
        <SectionHeading eyebrow="Produtos Essenciais" title="Soluções para organizar seu negócio." description="Conheça os sistemas Essenciais da C2T Tecnologia e experimente suas demonstrações." />
        <span className="section-count">02 / produtos</span>
      </div>
      <div className="projects-grid">
        {products.map((product, index) => {
          const Icon = product.icon
          return <article className="project-card" key={product.path}>
            <div className="project-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 190 }}>
              <Icon size={76} aria-hidden="true" />
              <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div className="project-info">
              <div className="project-info-copy">
                <span className="project-category">{product.category}</span>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <div className="project-techs"><span>R$ 99,90/ano</span><span>15 dias de teste</span></div>
              </div>
              <Link className="project-detail-link" to={product.path}>Conhecer produto <ArrowUpRight size={17} /></Link>
              <a className="project-detail-link" href={product.demo} target="_blank" rel="noopener noreferrer">Testar demonstração <PlayCircle size={17} /></a>
            </div>
          </article>
        })}
      </div>
    </div>
  </section>
}
