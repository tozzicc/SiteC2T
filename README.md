# Site C2T Tecnologia

O site usa Supabase para o catálogo comercial e Edge Functions para o checkout Mercado Pago. O checkout valida a oferta no banco, reserva pedidos com idempotência, consulta a Order no provedor e só considera pagamento aprovado após webhook autenticado.

## ET-12 — Gestão de Projetos Essencial

O projeto `gestao-de-projetos` comercializa o Gestão de Projetos Essencial por R$ 99,90 anuais, em BRL, com teste gratuito de 15 dias, limite de 10 usuários ativos e 30 projetos. A migration `supabase/migrations/20261228200000_et12_gestao_projects_commercial.sql` atualiza somente esse slug.

Após a confirmação server-side do Mercado Pago, `mercado-pago-webhook` assina uma chamada HMAC para o backend do produto. O backend registra o pedido idempotente, provisiona a empresa, atribui a assinatura anual e retorna o fluxo seguro de convite administrativo. O retorno do navegador nunca é usado como prova de pagamento.

Configuração operacional por ambiente: `GESTAO_PROVISIONING_URL` e `GESTAO_PROVISIONING_SECRET` na Edge Function; o segredo correspondente é `C2T_PROVISIONING_SECRET` no backend do Gestão. Nenhum valor real ou credencial é versionado. A migration e as funções devem ser aplicadas somente pelo processo autorizado de infraestrutura; esta execução não realizou deploy nem cobrança real.
