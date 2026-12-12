import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8')

test('Agenda Essencial é oferta distinta do projeto Agenda legado',()=>{
  const app=read('src/App.tsx')
  assert.match(app, /path="\/agenda-essencial"/)
  assert.match(app, /AgendaEssencialTeaser/)
  assert.match(app, /path="\/projetos\/:slug"/)
})
test('preço e termos são exibidos sem habilitar pagamentos por padrão',()=>{
  const page=read('src/pages/AgendaEssencialPage.tsx')
  const env=read('.env.example')
  assert.match(page,/R\$ 99,90/)
  assert.match(page,/15 dias/)
  assert.match(page,/Até 3 profissionais/)
  assert.doesNotMatch(page, /Comprar agora/)
  assert.ok(page.includes('Pagar R$ 99,90'))
  assert.match(page,/Testar demonstração/)
  assert.ok(page.includes('agenda-essencial-demo.vercel.app'))
  assert.doesNotMatch(page,/Solicitar contratação/)
  assert.match(page,/Pagamento temporariamente indisponível/)
  assert.match(page,/id="comprar"/)
  assert.match(page,/startAgendaCheckout/)
  assert.match(read('src/App.tsx'), /Navigate to="\/agenda-essencial#comprar"/)
  assert.match(env,/VITE_AGENDA_ESSENCIAL_CHECKOUT_ENABLED=false/)
})
test('checkout tem preço fixo no servidor e não usa preço enviado pelo comprador',()=>{
  const api=read('supabase/functions/create-agenda-essencial-order/index.ts')
  assert.match(api,/const PRICE = '99\.90'/)
  assert.match(api,/AGENDA_CHECKOUT_ENABLED/)
  assert.match(api,/AGENDA_CHECKOUT_LIVE_ENABLED/)
  assert.match(api,/idempotencyKey/)
  assert.match(api,/c2t-agenda-/)
  assert.doesNotMatch(api,/data\.price|data\.amount/)
})
test('webhook verifica assinatura, consulta Mercado Pago e chama ativação autenticada',()=>{
  const webhook=read('supabase/functions/agenda-essencial-webhook/index.ts')
  assert.match(webhook,/webhookManifest/)
  assert.match(webhook,/amountEquals\(provider\.total_paid_amount,99\.90\)/)
  assert.match(webhook,/x-c2t-signature/)
  assert.match(webhook,/AGENDA_C2T_SHARED_SECRET/)
  assert.match(webhook,/activation_status/)
})
