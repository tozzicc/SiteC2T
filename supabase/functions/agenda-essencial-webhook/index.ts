import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { amountEquals, isTerminalStatus, mapOrderStatus, parseSignature, statusRank, webhookManifest, type MercadoPagoOrder } from '../_shared/mercado-pago.ts'

const ORDERS_URL = 'https://api.mercadopago.com/v1/orders'
const json = { 'Content-Type':'application/json' }
const reply = (status:number,body:object)=>new Response(JSON.stringify(body),{status,headers:json})
const fmt=(s:string)=>new TextEncoder().encode(s)

async function hmac(secret:string,message:string) {
  const key=await crypto.subtle.importKey('raw',fmt(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC',key,fmt(message)))].map(b=>b.toString(16).padStart(2,'0')).join('')
}
function equalHex(a:string,b:string) {
  if(!/^[a-f0-9]{64}$/i.test(a)||!/^[a-f0-9]{64}$/i.test(b))return false
  let diff=0;for(let i=0;i<64;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i)
  return diff===0
}
type AgendaRow={
  id:string;external_reference:string;provider_order_id:string;provider_environment:'test'|'production';
  trade_name:string;requested_slug:string;buyer_email:string;status:string;activation_status:string;
  activation_attempts:number;amount_cents:number;currency:string
}

Deno.serve(async request=>{
  if(request.method!=='POST')return reply(405,{error:'method_not_allowed'})
  const secret=Deno.env.get('MERCADOPAGO_WEBHOOK_SECRET')||''
  const token=Deno.env.get('MERCADOPAGO_ACCESS_TOKEN')||''
  const dbUrl=Deno.env.get('SUPABASE_URL')||''
  const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||''
  if(!secret||!token||!dbUrl||!serviceKey)return reply(503,{error:'webhook_not_configured'})
  const dataId=new URL(request.url).searchParams.get('data.id')||''
  const requestId=request.headers.get('x-request-id')||''
  const signature=parseSignature(request.headers.get('x-signature'))
  const ts=Number(signature.ts)
  if(!dataId||!requestId||!Number.isSafeInteger(ts)||Math.abs(Date.now()-ts*1000)>15*60*1000||
     !equalHex(await hmac(secret,webhookManifest(dataId,requestId,signature.ts)),signature.v1||''))
    return reply(401,{error:'invalid_signature'})
  let event:Record<string,unknown>
  try{event=await request.json()}catch{return reply(400,{error:'invalid_payload'})}
  const data=event.data&&typeof event.data==='object'?event.data as Record<string,unknown>:{}
  if(event.type!=='order'||data.id!==dataId)return reply(400,{error:'invalid_order_notification'})
  let provider:MercadoPagoOrder & {live_mode?:unknown}
  try{
    const response=await fetch(`${ORDERS_URL}/${encodeURIComponent(dataId)}`,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:AbortSignal.timeout(12000)})
    if(!response.ok)return reply(503,{error:'provider_order_unavailable'})
    provider=await response.json()
  }catch{return reply(503,{error:'provider_unavailable'})}
  if(provider.id!==dataId||provider.type!=='online'||typeof provider.external_reference!=='string'||
     !provider.external_reference.startsWith('c2t-agenda-'))return reply(422,{error:'provider_order_mismatch'})
  const db=createClient(dbUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data:found,error:lookupError}=await db.from('agenda_essencial_orders').select(
    'id,external_reference,provider_order_id,provider_environment,trade_name,requested_slug,buyer_email,status,activation_status,activation_attempts,amount_cents,currency'
  ).eq('provider_order_id',dataId).eq('external_reference',provider.external_reference).maybeSingle()
  if(lookupError)return reply(503,{error:'database_unavailable'})
  if(!found)return reply(503,{error:'order_not_yet_recorded'})
  const order=found as AgendaRow
  const expectedLive=order.provider_environment==='production'
  const mismatch=order.currency!=='BRL'||order.amount_cents!==9990||
    provider.currency!=='BRL'||!amountEquals(provider.total_amount,99.90)||
    (provider.live_mode!==undefined && provider.live_mode!==expectedLive)
  if(mismatch)return reply(422,{error:'order_value_mismatch'})
  const status=mapOrderStatus(provider)
  if(status==='approved'&&!amountEquals(provider.total_paid_amount,99.90))return reply(422,{error:'paid_amount_mismatch'})
  const effective=isTerminalStatus(order.status)&&statusRank(order.status)>statusRank(status)?order.status:status
  const {error:statusError}=await db.from('agenda_essencial_orders').update({
    status:effective,provider_status:String(provider.status||''),provider_status_detail:String(provider.status_detail||''),
    ...(effective==='approved'?{confirmed_at:new Date().toISOString()}:{}),updated_at:new Date().toISOString()
  }).eq('id',order.id)
  if(statusError)return reply(503,{error:'database_update_failed'})
  if(effective!=='approved')return reply(200,{received:true,status:effective})
  if(['onboarding','active'].includes(order.activation_status))return reply(200,{received:true,status:'approved',activation:order.activation_status,idempotent:true})
  const endpoint=Deno.env.get('AGENDA_ACTIVATION_URL')||''
  const shared=Deno.env.get('AGENDA_C2T_SHARED_SECRET')||''
  let url:URL
  try{
    url=new URL(endpoint)
    if(url.protocol!=='https:'||url.pathname!=='/api/integrations/c2t/activate'||url.search||url.hash)throw Error('bad_url')
  }catch{return reply(503,{error:'agenda_activation_not_configured'})}
  if(shared.length<32)return reply(503,{error:'agenda_activation_not_configured'})
  const payload={
    product:'agenda-essencial',paymentStatus:'approved',providerOrderId:dataId,
    amountCents:9990,currency:'BRL',liveMode:expectedLive,
    tradeName:order.trade_name,slug:order.requested_slug,email:order.buyer_email,timeZone:'America/Sao_Paulo'
  }
  const body=JSON.stringify(payload)
  const timestamp=String(Math.floor(Date.now()/1000))
  const signed=await hmac(shared,`${timestamp}.${body}`)
  let response:Response
  try{response=await fetch(url.toString(),{method:'POST',headers:{...json,
    'x-c2t-timestamp':timestamp,'x-c2t-signature':signed},body,signal:AbortSignal.timeout(15000)})}
  catch{return reply(503,{error:'agenda_activation_unavailable'})}
  const {error:activationError}=await db.from('agenda_essencial_orders').update({
    activation_status:response.ok?'onboarding':'pending',
    activation_error:response.ok?null:`agenda_http_${response.status}`,
    activation_attempts:order.activation_attempts+1,
    ...(response.ok?{activated_at:new Date().toISOString()}:{}),
    updated_at:new Date().toISOString()
  }).eq('id',order.id)
  if(activationError)return reply(503,{error:'activation_result_save_failed'})
  if(!response.ok)return reply(503,{error:'activation_pending_retry'})
  return reply(200,{received:true,status:'approved',activation:'onboarding'})
})
