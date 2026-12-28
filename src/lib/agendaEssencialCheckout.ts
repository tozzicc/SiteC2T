export type AgendaPurchaseRequest = {
  tradeName: string
  slug: string
  email: string
  timeZone: 'America/Sao_Paulo'
  idempotencyKey: string
}
const endpoint = import.meta.env.VITE_AGENDA_ESSENCIAL_CHECKOUT_URL?.trim() ?? ''
export const agendaCheckoutEnabled = import.meta.env.VITE_AGENDA_ESSENCIAL_CHECKOUT_ENABLED === 'true' &&
  /^https:\/\/[a-z0-9.-]+\.supabase\.co\/functions\/v1\/create-agenda-essencial-order$/i.test(endpoint)

export async function startAgendaCheckout(input: AgendaPurchaseRequest): Promise<string> {
  if (!agendaCheckoutEnabled) throw new Error('Checkout não habilitado. Solicite a contratação à C2T.')
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const error = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string' ? data.error : 'Não foi possível iniciar o pagamento.'
    throw new Error(error)
  }
  const result = data && typeof data === 'object' ? data as Record<string, unknown> : {}
  if (typeof result.checkoutUrl !== 'string') throw new Error('Endereço de pagamento inválido.')
  try {
    const url = new URL(result.checkoutUrl)
    if (url.protocol === 'https:' && (url.hostname === 'mercadopago.com' || url.hostname.endsWith('.mercadopago.com') ||
      url.hostname === 'mercadopago.com.br' || url.hostname.endsWith('.mercadopago.com.br'))) return url.toString()
  } catch { /* retorno inválido do provedor */ }
  throw new Error('Endereço de pagamento inválido.')
}
