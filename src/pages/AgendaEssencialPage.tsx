import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, Check, ArrowLeft, ArrowRight, ShieldCheck, Users, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { agendaCheckoutEnabled, startAgendaCheckout } from '../lib/agendaEssencialCheckout'
import { getContactUrl } from '../utils/contact'
import { setPageSeo } from '../utils/seo'

const benefits = [
  'Agendamento online pelo endereço do seu estabelecimento',
  'Até 3 profissionais e 30 serviços',
  'Até 500 clientes e 500 agendamentos por mês',
  'Controle da agenda, histórico e resumo financeiro',
  'Cadastro e acesso dos seus clientes',
  'Um administrador por estabelecimento',
]
const contactMessage = 'Quero contratar a Agenda Essencial por R$ 99,90 ao ano. Gostaria de receber as instruções de pagamento e ativação do estabelecimento.'
const contact = `${getContactUrl('Agenda')}&mensagem=${encodeURIComponent(contactMessage)}`

export function AgendaEssencialPage() {
  const [form, setForm] = useState({ tradeName: '', slug: '', email: '' })
  const [key, setKey] = useState(() => crypto.randomUUID())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => setPageSeo('Agenda Essencial | C2T Tecnologia', 'Agenda Essencial: sistema de agendamento online para estabelecimentos, por R$ 99,90 ao ano, com teste de 15 dias.'), [])

  async function purchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agendaCheckoutEnabled || submitting) return
    setSubmitting(true); setError('')
    try {
      const checkoutUrl = await startAgendaCheckout({ ...form, timeZone: 'America/Sao_Paulo', idempotencyKey: key })
      window.location.assign(checkoutUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível iniciar a contratação.')
    } finally { setSubmitting(false) }
  }

  return <main className="agenda-product">
    <section className="agenda-product-hero"><div className="container agenda-product-head">
      <div className="agenda-product-copy">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Voltar ao site C2T</Link>
        <span className="eyebrow">C2T Tecnologia · Software como serviço</span>
        <h1>Agenda <em>Essencial.</em></h1>
        <p className="agenda-product-lead">Organize seu atendimento e deixe seus clientes agendarem online. Um sistema simples para o seu estabelecimento.</p>
        <div className="agenda-product-facts"><span><CalendarDays size={17} /> Agenda online</span><span><Users size={17} /> Gestão de clientes</span><span><ShieldCheck size={17} /> Acesso protegido</span></div>
        <a className="button button-primary" href="#contratar">Quero contratar <ArrowRight size={17} /></a>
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
    <section id="contratar" className="agenda-purchase-section"><div className="container agenda-purchase-layout">
      <div>
        <span className="eyebrow">Contratação e ativação</span>
        <h2>Comece com a Agenda Essencial.</h2>
        <p>A compra é realizada pelo site C2T. Após a confirmação do pagamento, o estabelecimento recebe um convite seguro para definir a senha administrativa e começar a usar a agenda.</p>
        <p className="agenda-purchase-note">Você terá um endereço próprio para compartilhar com os clientes. Cada estabelecimento mantém os seus dados separados.</p>
      </div>
      <div className="agenda-purchase-card">
        {agendaCheckoutEnabled ? <form onSubmit={(event) => void purchase(event)}>
          <h3>Seus dados para contratação</h3>
          <label>Nome do estabelecimento<input required maxLength={120} value={form.tradeName} onChange={e=>setForm({ ...form, tradeName:e.target.value })} placeholder="Ex.: Barbearia Modelo" /></label>
          <label>Endereço desejado<input required minLength={3} maxLength={63} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={e=>setForm({ ...form, slug:e.target.value.toLowerCase() })} placeholder="barbearia-modelo" /></label>
          <label>E-mail do administrador<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={e=>setForm({ ...form, email:e.target.value })} placeholder="voce@empresa.com.br" /></label>
          {error && <p className="agenda-product-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={submitting}><CreditCard size={17} /> {submitting ? 'Preparando pagamento...' : 'Ir para o pagamento'}</button>
          <p className="agenda-purchase-note">A confirmação e a ativação dependem de pagamento aprovado pelo provedor. Não solicitamos sua senha.</p>
        </form> : <>
          <h3>Solicite sua contratação</h3>
          <p>O checkout automático está em homologação. Nossa equipe pode orientar sobre a contratação e a ativação do sistema.</p>
          <Link className="button button-primary" to={contact}>Solicitar contratação <ArrowRight size={17} /></Link>
          <p className="agenda-purchase-note">O acesso ao sistema só será liberado após confirmação e ativação. Não há cobrança automática nesta página por enquanto.</p>
        </>}
      </div>
    </div></section>
  </main>
}
