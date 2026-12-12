import { useEffect } from 'react'
import { CalendarDays, Check, ArrowLeft, ArrowRight, ShieldCheck, Users, PlayCircle, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { setPageSeo } from '../utils/seo'
import { agendaCheckoutEnabled } from '../lib/agendaEssencialCheckout'

export const AGENDA_DEMO_URL = 'https://agenda-essencial-demo.vercel.app/'

const benefits = [
  'Agendamento online pelo endereço do seu estabelecimento',
  'Até 3 profissionais e 30 serviços',
  'Até 500 clientes e 500 agendamentos por mês',
  'Controle da agenda, histórico e resumo financeiro',
  'Cadastro e acesso dos seus clientes',
  'Um administrador por estabelecimento',
]

export function AgendaEssencialPage() {
  useEffect(() => setPageSeo('Agenda Essencial | C2T Tecnologia', 'Agenda Essencial: sistema de agendamento online para estabelecimentos, por R$ 99,90 ao ano, com teste de 15 dias.'), [])
  return <main className="agenda-product">
    <section className="agenda-product-hero"><div className="container agenda-product-head">
      <div className="agenda-product-copy">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Voltar ao site C2T</Link>
        <span className="eyebrow">C2T Tecnologia · Sistema de agendamentos</span>
        <h1>Agenda <em>Essencial.</em></h1>
        <p className="agenda-product-lead">Organize seu atendimento e deixe seus clientes agendarem online. Um sistema simples para o seu estabelecimento.</p>
        <div className="agenda-product-facts"><span><CalendarDays size={17} /> Agenda online</span><span><Users size={17} /> Gestão de clientes</span><span><ShieldCheck size={17} /> Acesso protegido</span></div>
        <div className="hero-actions">
          <Link className="button button-primary" to="/agenda-essencial/comprar"><CreditCard size={17}/> Comprar agora <ArrowRight size={17} /></Link>
          <a className="button button-ghost" href={AGENDA_DEMO_URL} target="_blank" rel="noopener noreferrer"><PlayCircle size={18}/> Testar demonstração</a>
        </div>
      </div>
      <div className="agenda-product-price">
        <span className="eyebrow">Plano Essencial</span>
        <div className="agenda-product-amount">R$ 99,90<span>/ano</span></div>
        <p>15 dias de teste inicial · Assinatura anual</p>
        <div className="agenda-product-rule" />
        <ul>{benefits.map((item) => <li key={item}><Check size={16} />{item}</li>)}</ul>
        <p className="agenda-product-disclaimer">WhatsApp automático não está incluído. Serviço opcional de terceiros.</p>
      </div>
    </div></section>
    <section className="agenda-purchase-section"><div className="container agenda-purchase-layout">
      <div>
        <span className="eyebrow">Compra pelo site C2T</span>
        <h2>Conheça, experimente e compre.</h2>
        <p>Você poderá escolher seu endereço exclusivo, informar o e-mail do administrador e realizar o pagamento pelo próprio C2T.</p>
        <p className="agenda-purchase-note">Após a confirmação segura da compra, a Agenda Essencial enviará o convite de ativação para o estabelecimento.</p>
      </div>
      <div className="agenda-purchase-card">
        <h3>Agenda Essencial — R$ 99,90/ano</h3>
        <p>Veja o sistema antes da compra e confira como funciona o agendamento de um cliente.</p>
        <a className="button button-ghost" href={AGENDA_DEMO_URL} target="_blank" rel="noopener noreferrer"><PlayCircle size={18}/> Abrir demonstração</a>
        <Link className="button button-primary" to="/agenda-essencial/comprar"><CreditCard size={17}/> Comprar agora</Link>
        {!agendaCheckoutEnabled && <p className="agenda-purchase-note" role="status">O link de compra já está disponível, mas a etapa de pagamento está temporariamente em homologação. Nenhum valor será cobrado até a liberação.</p>}
      </div>
    </div></section>
  </main>
}
