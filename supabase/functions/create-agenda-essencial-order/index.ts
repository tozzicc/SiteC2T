import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SITE_ORIGIN = 'https://www.c2ttecnologia.com.br'
const MP_ORDERS_URL = 'https://api.mercadopago.com/v1/orders'
const PRICE = '99.90'
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RESERVED = new Set(['api','assets','admin','login','register','my-bookings','forgot-password','reset-password','health','settings','privacy','plataforma','support','www','app','static','favicon'])
const jsonHeaders = { 'Content-Type': 'application/json' }
type CheckoutRow = { id: string; idempotency_key: string; external_reference: string; requested_slug: string; trade_name: string; buyer_email: string; checkout_url: string | null; provider_order_id: string | null; status: string }
function allowedOrigins() { return (Deno.env.get('CHECKOUT_ALLOWED_ORIGINS') || SITE_ORIGIN).split(',').map(x=>x.trim()).filter(Boolean) }
function cors(origin: string | null) {
  const headers = new Headers(jsonHeaders)
  if (origin && allowedOrigins().includes(origin)) { headers.set('Access-Control-Allow-Origin',origin); headers.set('Vary','Origin') }
  headers.set('Access-Control-Allow-Headers','content-type,apikey,authorization')
  headers.set('Access-Control-Allow-Methods','POST,OPTIONS')
  return headers
}
function send(origin: string | null, status: number, body: object) { return new Response(JSON.stringify(body),{status,headers:cors(origin)}) }
function checkoutValid(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try { const x=new URL(value);return x.protocol==='https:' && ['mercadopago.com','mercadopago.com.br'].some(host=>x.hostname===host || x.hostname.endsWith('.'+host)) } catch { return false }
}
function callback(path: string) { return new URL(path, SITE_ORIGIN).toString() }
Deno.serve(async request=>{
  const origin=request.headers.get('origin')
  if (!origin || !allowedOrigins().includes(origin)) return send(origin,403,{error:'Origem não autorizada.'})
  if (request.method==='OPTIONS') return new Response(null,{status:204,headers:cors(origin)})
  if (request.method!=='POST') return send(origin,405,{error:'Método não permitido.'})
  const mode=Deno.env.get('MERCADOPAGO_ENVIRONMENT') || 'test'
  if (Deno.env.get('AGENDA_CHECKOUT_ENABLED')!=='true' || !['test','production'].includes(mode) ||
      (mode==='production' && Deno.env.get('AGENDA_CHECKOUT_LIVE_ENABLED')!=='true'))
    return send(origin,503,{error:'Checkout da Agenda Essencial ainda indisponível.',code:'agenda_checkout_disabled'})
  const accessToken=Deno.env.get('MERCADOPAGO_ACCESS_TOKEN')
  const dbUrl=Deno.env.get('SUPABASE_URL')
  const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!accessToken || !dbUrl || !serviceKey) return send(origin,503,{error:'Integração de pagamentos não configurada.'})
  if (Number(request.headers.get('content-length')||0)>10000) return send(origin,413,{error:'Dados muito extensos.'})
  let data: Record<string,unknown>
  try { const obj=await request.json();if(!obj || typeof obj!=='object'||Array.isArray(obj))throw Error('invalid');data=obj } catch { return send(origin,400,{error:'Dados inválidos.'}) }
  const idempotencyKey=typeof data.idempotencyKey==='string'?data.idempotencyKey:''
  const tradeName=typeof data.tradeName==='string'?data.tradeName.trim():''
  const slug=typeof data.slug==='string'?data.slug.trim():''
  const email=typeof data.email==='string'?data.email.trim().toLowerCase():''
  if(Object.keys(data).some(k=>!['idempotencyKey','tradeName','slug','email','timeZone'].includes(k)) ||
     !ID_RE.test(idempotencyKey)||tradeName.length<1||tradeName.length>120||
     slug.length<3||slug.length>63||!SLUG_RE.test(slug)||RESERVED.has(slug)||
     !EMAIL_RE.test(email)||email.length>254||data.timeZone!=='America/Sao_Paulo')
    return send(origin,400,{error:'Preencha os dados válidos do estabelecimento.'})
  const db=createClient(dbUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}})
  const reference=`c2t-agenda-${idempotencyKey}`
  const { data:inserted,error:insertError }=await db.from('agenda_essencial_orders').insert({
    idempotency_key:idempotencyKey,external_reference:reference,trade_name:tradeName,requested_slug:slug,buyer_email:email,
    provider_environment:mode,status:'reserved'
  }).select('id,idempotency_key,external_reference,requested_slug,trade_name,buyer_email,checkout_url,provider_order_id,status').single()
  if(insertError){
    if(insertError.code!=='23505')return send(origin,503,{error:'Não foi possível reservar a compra.'})
    const {data:existing,error:readError}=await db.from('agenda_essencial_orders').select('id,idempotency_key,external_reference,requested_slug,trade_name,buyer_email,checkout_url,provider_order_id,status').eq('idempotency_key',idempotencyKey).maybeSingle()
    if(readError)return send(origin,503,{error:'Não foi possível verificar a compra.'})
    if(!existing)return send(origin,409,{error:'O endereço solicitado já está reservado.'})
    const row=existing as CheckoutRow
    if(row.external_reference!==reference||row.requested_slug!==slug||row.trade_name!==tradeName||row.buyer_email!==email)
      return send(origin,409,{error:'Identificador de compra já utilizado com outros dados.'})
    if(row.status==='created'&&checkoutValid(row.checkout_url))return send(origin,200,{checkoutUrl:row.checkout_url,orderId:row.provider_order_id,reference})
    return send(origin,409,{error:'Compra já iniciada. Aguarde a confirmação ou solicite verificação antes de tentar outra vez.',code:'checkout_in_progress'})
  }
  const row=inserted as CheckoutRow
  const body={
    type:'online',processing_mode:'manual',capture_mode:'automatic',total_amount:PRICE,
    external_reference:reference,description:'Agenda Essencial — assinatura anual',
    payer:{email},items:[{title:'Agenda Essencial — 12 meses',description:'Assinatura anual do sistema Agenda Essencial',quantity:1,unit_price:PRICE}],
    config:{online:{
      success_url:callback('/agenda-essencial/pagamento/sucesso?ref='+encodeURIComponent(reference)),
      failure_url:callback('/agenda-essencial/pagamento/recusado?ref='+encodeURIComponent(reference)),
      pending_url:callback('/agenda-essencial/pagamento/pendente?ref='+encodeURIComponent(reference)),auto_return:'approved'
    }}
  }
  let res:Response
  try {
    res=await fetch(MP_ORDERS_URL,{method:'POST',headers:{...jsonHeaders,Authorization:`Bearer ${accessToken}`,'X-Idempotency-Key':idempotencyKey},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
  }catch{
    await db.from('agenda_essencial_orders').update({status:'unknown',updated_at:new Date().toISOString()}).eq('id',row.id)
    return send(origin,503,{error:'Resultado do provedor desconhecido. Não repita o pagamento automaticamente.',code:'checkout_unknown'})
  }
  if(!res.ok){
    await db.from('agenda_essencial_orders').update({status:'failed',updated_at:new Date().toISOString()}).eq('id',row.id)
    return send(origin,502,{error:'Não foi possível iniciar o pagamento.'})
  }
  let mp:unknown
  try{mp=await res.json()}catch{mp=null}
  const order=mp&&typeof mp==='object'?mp as Record<string,unknown>:{}
  if(typeof order.id!=='string'||!checkoutValid(order.checkout_url)){
    await db.from('agenda_essencial_orders').update({status:'unknown',updated_at:new Date().toISOString()}).eq('id',row.id)
    return send(origin,503,{error:'Resultado do provedor desconhecido. Não repita o pagamento automaticamente.',code:'checkout_unknown'})
  }
  const {error:saveError}=await db.from('agenda_essencial_orders').update({
    status:'created',provider_order_id:order.id,checkout_url:order.checkout_url,updated_at:new Date().toISOString()
  }).eq('id',row.id)
  if(saveError)return send(origin,503,{error:'Pagamento criado, mas confirmação do registro pendente. Contate o suporte.',code:'checkout_unknown'})
  return send(origin,201,{checkoutUrl:order.checkout_url,orderId:order.id,reference})
})
