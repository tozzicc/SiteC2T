import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'

const migration = readFileSync(new URL('../supabase/migrations/20261228200000_et12_gestao_projects_commercial.sql', import.meta.url), 'utf8')
const webhook = readFileSync(new URL('../supabase/functions/mercado-pago-webhook/index.ts', import.meta.url), 'utf8')
const status = readFileSync(new URL('../supabase/functions/get-checkout-status/index.ts', import.meta.url), 'utf8')

test('ET-12 configura somente a oferta anual do Gestão de Projetos Essencial', () => {
  assert.match(migration, /p\.slug\s*=\s*'gestao-de-projetos'/i)
  assert.match(migration, /setup_price\s*=\s*99\.90/)
  assert.match(migration, /Assinatura anual/)
  assert.match(migration, /15 dias/)
  assert.match(migration, /10 usuários ativos/)
  assert.match(migration, /30 projetos/)
  assert.match(migration, /raise exception/)
})

test('ET-12 só provisiona depois da confirmação aprovada e usa assinatura interna', () => {
  assert.match(webhook, /nextStatus === 'approved'/)
  assert.match(webhook, /GESTAO_PROVISIONING_URL/)
  assert.match(webhook, /X-C2T-Signature/)
  assert.match(webhook, /provisioning_status: 'completed'/)
  assert.match(status, /provisioning_link/)
})
