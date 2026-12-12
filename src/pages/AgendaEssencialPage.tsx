import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, Check, ArrowLeft, ArrowRight, ShieldCheck, Users, PlayCircle, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { setPageSeo } from '../utils/seo'
import { agendaCheckoutEnabled, startAgendaCheckout } from '../lib/agendaEssencialCheckout'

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
  const [form, setForm] = useState({ tradeName: '', slug: '', email: '' })
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => setPageSeo('Agenda Essencial | C2T Tecnologia', 'Agenda Essencial: sistema de agendamento online para estabelecimentos, por R$ 99,90 ao ano, com teste de 15 dias.'), [])

  async function purchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agendaCheckoutEnabled || submitting) return
    setError('')
    setSubmitting(true)
    try {
      const checkoutUrl = await startAgendaCheckout({
        tradeName: form.tradeName.trim(),
        slug: form.slug.trim().toLowerCase(),
        email: form.email.trim(),
        timeZone: 'America/Sao_Paulo',
        idempotencyKey,
      })
      window.location.assign(checkoutUrl)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível iniciar o pagamento.')
    } finally { setSubmitting(false) }
  }

  return <main className="agenda-product">
    <section className="agenda-product-hero"><div className="container agenda-product-head">
      <div className="agenda-product-copy">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Voltar ao site C2T</Link>
        <span className="eyebrow">C2T Tecnologia · Sistema de agendamentos</span>
        <h1>Agenda <em>Essencial.</em></h1>
        <p className="agenda-product-lead">Organize seu atendimento e deixe seus clientes agendarem online. Um sistema simples para o seu estabelecimento.</p>
        <div className="agenda-product-facts"><span><CalendarDays size={17} /> Agenda online</span><span><Users size={17} /> Gestão de clientes</span><span><ShieldCheck size={17} /> Acesso protegido</span></div>
        <div className="hero-actions">
          <a className="button button-primary" href="#comprar"><CreditCard size={17} /> Comprar agora <ArrowRight size={17} /></a>
          <a className="button button-ghost" href={AGENDA_DEMO_URL} target="_blank" rel="noopener noreferrer"><PlayCircle size={18} /> Testar demonstração</a>
        </div>
      </div>
      <div className="agenda-product-price">
        <span className="eyebrow">Plano Essencial</span>
        <div className="agenda-product-amount">R$ 99,90<span>/ano</span></div>
        <p>15 dias de teste inicial · Assinatura anual</p>
        <div className="agenda-product-rule" />
        <ul>{benefits.map(item => <li key={item}><Check size={16} />{item}</li>)}</ul>
        <p className="agenda-product-disclaimer">WhatsApp automático não está incluído. Serviço opcional de terceiros.</p>
      </div>
    </div></section>
    <section id="comprar" className="agenda-purchase-section"><div className="container agenda-purchase-layout">
      <div>
        <span className="eyebrow">Compra no site C2T</span>
        <h2>Compre a Agenda Essencial.</h2>
        <p>O pagamento é realizado no C2T. Após a confirmação, você receberá um convite para ativar o estabelecimento, cadastrar seus serviços e começar a receber agendamentos.</p>
        <p className="agenda-purchase-note">Quer conhecer o sistema primeiro? <a href={AGENDA_DEMO_URL} target="_blank" rel="noopener noreferrer">Abra a demonstração da Agenda Essencial</a>.</p>
      </div>
      <div className="agenda-purchase-card">
        <h3>Comprar Agenda Essencial — R$ 99,90/ano</h3>
        <form onSubmit={event => void purchase(event)}>
          <label htmlFor="agenda-trade-name">Nome do estabelecimento
            <input id="agenda-trade-name" required maxLength={120} autoComplete="organization" value={form.tradeName} onChange={event => setForm({ ...form, tradeName: event.target.value })} placeholder="Ex.: Barbearia Modelo" />
          </label>
          <label htmlFor="agenda-slug">Endereço desejado
            <input id="agenda-slug" required minLength={3} maxLength={63} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Letras minúsculas, números e hífens" value={form.slug} onChange={event => setForm({ ...form, slug: event.target.value.toLowerCase() })} placeholder="barbearia-modelo" />
          </label>
          <label htmlFor="agenda-email">E-mail do administrador
            <input id="agenda-email" required type="email" autoComplete="email" maxLength={254} value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="voce@empresa.com.br" />
          </label>
          {error && <p role="alert" className="agenda-product-error">{error}</p>}
          <button type="submit" className="button button-primary" disabled={!agendaCheckoutEnabled || submitting}><CreditCard size={17} /> {submitting ? 'Preparando pagamento...' : 'Pagar R$ 99,90'}</button>
          {!agendaCheckoutEnabled && <p className="agenda-purchase-note" role="status">Pagamento temporariamente indisponível: a integração segura de cobrança e ativação ainda está em homologação. Nenhum valor será cobrado agora.</p>}
          <p className="agenda-purchase-note">Nunca informe senha ou dados do cartão neste formulário. O pagamento, quando liberado, será realizado no ambiente seguro do provedor.</p>
        </form>
      </div>
    </div></section>
  </main>
}
