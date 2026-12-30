import { ArrowUpRight, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AgendaEssencialTeaser() {
  return <section id="projetos" className="agenda-feature-section" aria-labelledby="agenda-feature-title">
    <div className="container agenda-feature-inner">
      <div className="agenda-feature-icon"><CalendarDays size={34} /></div>
      <div>
        <span className="eyebrow">Produto C2T · Agendamento online</span>
        <h2 id="agenda-feature-title">Agenda Essencial</h2>
        <p>Mais organização para seu negócio e agendamento fácil para seus clientes. R$ 99,90 por ano, com 15 dias de teste inicial.</p>
      </div>
      <Link to="/agenda-essencial" className="button button-primary">Conhecer e comprar <ArrowUpRight size={17} /></Link>
    </div>
  </section>
}
