import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { setPageSeo } from '../utils/seo'
type OrderState = { status:string; activationStatus:string }
const endpoint=import.meta.env.VITE_AGENDA_ESSENCIAL_STATUS_URL?.trim()??''
const kinds={sucesso:'Pagamento em verificação',pendente:'Pagamento pendente',recusado:'Pagamento não concluído'}
export function AgendaPaymentStatusPage({ kind }:{kind:'sucesso'|'pendente'|'recusado'}) {
  const [params]=useSearchParams()
  const reference=params.get('ref')||params.get('external_reference')||''
  const [order,setOrder]=useState<OrderState|null>(null)
  const [statusError,setStatusError]=useState('')
  useEffect(()=>setPageSeo('Sua compra da Agenda Essencial | C2T','Acompanhe a confirmação segura do seu pedido da Agenda Essencial.'),[])
  useEffect(()=>{
    if(!reference||!endpoint)return
    let active=true
    async function fetchStatus(){
      for(let i=0;i<8 && active;i++){
        try{
          const url=new URL(endpoint);url.searchParams.set('ref',reference)
          const response=await fetch(url)
          const body=await response.json() as OrderState
          if(!response.ok)throw Error('status_indisponivel')
          if(active)setOrder(body)
          if(['approved','rejected','canceled'].includes(body.status))return
        }catch{if(active)setStatusError('Não conseguimos consultar o pedido agora. A confirmação do pagamento será feita pelo servidor.')}
        if(i<7)await new Promise(resolve=>setTimeout(resolve,2000))
      }
    }
    void fetchStatus();return ()=>{active=false}
  },[reference])
  const approved=order?.status==='approved'
  const waiting=approved&&!['onboarding','active'].includes(order.activationStatus)
  const title=approved?(waiting?'Pagamento aprovado — ativação em andamento':'Pagamento aprovado — confira seu e-mail'):
    order?.status==='rejected'||order?.status==='canceled'?'Pagamento não aprovado':kinds[kind]
  const description=approved?waiting?
    'Seu pagamento foi confirmado. Estamos concluindo a criação do estabelecimento e o envio do convite administrativo.':
    'A compra foi confirmada. O convite seguro permite cadastrar sua senha e ativar o estabelecimento. Confira sua caixa de entrada e o spam.':
    'O retorno do checkout não comprova pagamento. Aguarde a confirmação segura do Mercado Pago antes de considerar a contratação concluída.'
  return <main className="agenda-product agenda-purchase-section">
    <div className="container agenda-payment-status">
      <span className="eyebrow">Agenda Essencial · C2T Tecnologia</span>
      <h1>{title}</h1><p>{description}</p>
      {statusError&&<p role="status">{statusError}</p>}
      {reference&&<p className="agenda-purchase-note">Referência do pedido: {reference}</p>}
      <div className="hero-actions">
        <Link to="/agenda-essencial" className="button button-primary">Voltar à Agenda Essencial</Link>
        <Link to="/contato?assunto=Agenda" className="button button-ghost">Falar com a C2T</Link>
      </div>
    </div>
  </main>
}
