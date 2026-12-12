import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, CreditCard, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { agendaCheckoutEnabled, startAgendaCheckout } from '../lib/agendaEssencialCheckout'
import { setPageSeo } from '../utils/seo'

export function AgendaCheckoutPage() {
  const [form, setForm] = useState({ tradeName:'', slug:'', email:'' })
  const [key] = useState(() => crypto.randomUUID())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => setPageSeo('Comprar Agenda Essencial | C2T Tecnologia', 'Compra da Agenda Essencial por R$ 99,90 ao ano, no site oficial da C2T Tecnologia.'), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agendaCheckoutEnabled || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const checkoutUrl = await startAgendaCheckout({
        tradeName: form.tradeName.trim(),
        slug: form.slug.trim(),
        email: form.email.trim(),
        timeZone:'America/Sao_Paulo',
        idempotencyKey: key,
      })
      window.location.assign(checkoutUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível iniciar o pagamento.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="agenda-product">
    <section className="agenda-purchase-section">
      <div className="container agenda-purchase-layout">
        <div>
          <Link className="back-link" to="/agenda-essencial"><ArrowLeft size={16}/> Voltar para Agenda Essencial</Link>
          <div className="mt-10">
            <span className="eyebrow">Compra online · C2T Tecnologia</span>
            <h1 style={{fontSize:'clamp(36px,4vw,56px)',lineHeight:1.1,marginTop:20}}>Comprar Agenda Essencial</h1>
            <p className="mt-6 text-lg text-slate-300">Plano Essencial por <strong>R$ 99,90 ao ano.</strong></p>
            <p className="mt-4 text-slate-400">Cadastre os dados do estabelecimento e prossiga para o pagamento quando o checkout estiver disponível. A ativação ocorrerá por convite enviado após a confirmação segura do pedido.</p>
            <div className="mt-6 flex items-start gap-3 text-sm text-slate-400"><ShieldCheck size={22} className="shrink-0 text-cyan-300"/> O pagamento acontece exclusivamente no C2T. A Agenda Essencial não solicita dados de cartão.</div>
          </div>
        </div>
        <div className="agenda-purchase-card">
          <form onSubmit={event => void submit(event)}>
            <h2 className="mb-5 text-2xl font-semibold">Dados para a compra</h2>
            <label>Nome do estabelecimento
              <input type="text" required maxLength={120} placeholder="Ex.: Barbearia Modelo" value={form.tradeName} onChange={e => setForm({...form,tradeName:e.target.value})}/>
            </label>
            <label>Endereço desejado
              <input type="text" required minLength={3} maxLength={63} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Letras minúsculas, números e hífens" placeholder="barbearia-modelo" value={form.slug} onChange={e => setForm({...form,slug:e.target.value.toLowerCase()})}/>
            </label>
            <label>E-mail do administrador
              <input type="email" autoComplete="email" required maxLength={254} placeholder="voce@empresa.com.br" value={form.email} onChange={e => setForm({...form,email:e.target.value})}/>
            </label>
            {error && <p role="alert" className="agenda-product-error">{error}</p>}
            <button className="button button-primary" type="submit" disabled={!agendaCheckoutEnabled || submitting}>
              <CreditCard size={18}/> {submitting ? 'Preparando checkout...' : agendaCheckoutEnabled ? 'Pagar R$ 99,90' : 'Pagamento em homologação'}
            </button>
            {!agendaCheckoutEnabled && <p className="agenda-purchase-note" role="status">O checkout está temporariamente desativado enquanto concluímos a ativação automática. Não recebemos pagamentos por esta página neste momento.</p>}
            <p className="agenda-purchase-note">Não informe senha nem dados de cartão neste formulário. O redirecionamento seguro ao provedor ocorrerá somente após a liberação do checkout.</p>
          </form>
        </div>
      </div>
    </section>
  </main>
}
