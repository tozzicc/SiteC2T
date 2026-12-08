import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
const SITE='https://www.c2ttecnologia.com.br'
const json={ 'Content-Type':'application/json' }
const REF=/^c2t-agenda-[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
function respond(request:Request,status:number,body:object){
  const origin=request.headers.get('origin')
  const allowed=(Deno.env.get('CHECKOUT_ALLOWED_ORIGINS')||SITE).split(',').map(x=>x.trim())
  const h=new Headers(json)
  if(origin && allowed.includes(origin)){h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin')}
  h.set('Access-Control-Allow-Methods','GET,OPTIONS')
  return new Response(status===204?null:JSON.stringify(body),{status,headers:h})
}
Deno.serve(async request=>{
  if(request.method==='OPTIONS')return respond(request,204,{})
  if(request.method!=='GET')return respond(request,405,{error:'Método não permitido.'})
  const ref=new URL(request.url).searchParams.get('ref')||''
  if(!REF.test(ref))return respond(request,400,{error:'Referência inválida.'})
  const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if(!url||!key)return respond(request,503,{error:'Consulta temporariamente indisponível.'})
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data,error}=await db.from('agenda_essencial_orders').select('status,activation_status').eq('external_reference',ref).maybeSingle()
  if(error)return respond(request,503,{error:'Não foi possível consultar o pedido.'})
  if(!data)return respond(request,404,{error:'Pedido não localizado.'})
  return respond(request,200,{status:data.status,activationStatus:data.activation_status})
})
