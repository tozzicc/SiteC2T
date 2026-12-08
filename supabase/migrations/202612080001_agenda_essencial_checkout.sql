-- ET Agenda Essencial: checkout próprio no C2T, separado de checkout_order_attempts.
-- Sem acesso público. Nenhum pagamento ou estabelecimento é criado por esta migration.
CREATE TABLE public.agenda_essencial_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code TEXT NOT NULL DEFAULT 'agenda-essencial' CHECK (product_code = 'agenda-essencial'),
  idempotency_key UUID NOT NULL UNIQUE,
  external_reference TEXT NOT NULL UNIQUE,
  trade_name TEXT NOT NULL CHECK (char_length(btrim(trade_name)) BETWEEN 1 AND 120),
  requested_slug TEXT NOT NULL CHECK (requested_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(requested_slug) BETWEEN 3 AND 63),
  buyer_email TEXT NOT NULL CHECK (char_length(btrim(buyer_email)) BETWEEN 3 AND 254),
  time_zone TEXT NOT NULL DEFAULT 'America/Sao_Paulo' CHECK (time_zone = 'America/Sao_Paulo'),
  amount_cents INTEGER NOT NULL DEFAULT 9990 CHECK (amount_cents = 9990),
  currency TEXT NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
  provider_environment TEXT NOT NULL CHECK (provider_environment IN ('test', 'production')),
  provider_order_id TEXT UNIQUE,
  checkout_url TEXT,
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved','created','pending','approved','rejected','canceled','failed','unknown')),
  activation_status TEXT NOT NULL DEFAULT 'not_started' CHECK (activation_status IN ('not_started','pending','onboarding','active','failed')),
  activation_attempts INTEGER NOT NULL DEFAULT 0 CHECK (activation_attempts >= 0),
  activation_error TEXT,
  activated_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  provider_status TEXT,
  provider_status_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX agenda_essencial_orders_reserved_slug_idx
  ON public.agenda_essencial_orders (requested_slug)
  WHERE status IN ('reserved','created','pending','approved','unknown');
CREATE INDEX agenda_essencial_orders_status_idx
  ON public.agenda_essencial_orders (status,activation_status,updated_at DESC);
ALTER TABLE public.agenda_essencial_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.agenda_essencial_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.agenda_essencial_orders TO service_role;
COMMENT ON TABLE public.agenda_essencial_orders IS 'Pedidos da Agenda Essencial feitos no checkout C2T. Sem acesso de clientes pela Data API.';
