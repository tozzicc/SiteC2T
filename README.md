# Site C2T Tecnologia

O site usa Supabase para o catálogo comercial e Edge Functions para o checkout Mercado Pago. O checkout valida a oferta no banco, reserva pedidos com idempotência, consulta a Order no provedor e só considera pagamento aprovado após webhook autenticado.

## ET-12 — Gestão de Projetos Essencial

O projeto `gestao-de-projetos` comercializa o Gestão de Projetos Essencial por R$ 99,90 anuais, em BRL, com teste gratuito de 15 dias, limite de 10 usuários ativos e 30 projetos. A migration `supabase/migrations/20261228200000_et12_gestao_projects_commercial.sql` atualiza somente esse slug.

Após a confirmação server-side do Mercado Pago, `mercado-pago-webhook` assina uma chamada HMAC para o backend do produto. O backend registra o pedido idempotente, provisiona a empresa, atribui a assinatura anual e retorna o fluxo seguro de convite administrativo. O retorno do navegador nunca é usado como prova de pagamento.

Configuração operacional por ambiente: `GESTAO_PROVISIONING_URL` e `GESTAO_PROVISIONING_SECRET` na Edge Function; o segredo correspondente é `C2T_PROVISIONING_SECRET` no backend do Gestão. Nenhum valor real ou credencial é versionado. A migration e as funções devem ser aplicadas somente pelo processo autorizado de infraestrutura; esta execução não realizou deploy nem cobrança real.

## Divulgação pública do Gestão de Projetos Essencial (30/12/2026)

O Site C2T apresenta o produto em `/gestao-projetos-essencial`, com destaque na página inicial e botão `Experimentar demonstração` apontando para `https://gestao-projetos-essencial.vercel.app/demo`.

A nova página é independente do catálogo antigo, que continua no Supabase e não foi removido nem alterado. A contratação online do Gestão de Projetos Essencial permanece **indisponível** até a revisão da migration comercial, publicação das Edge Functions e homologação da integração Mercado Pago. Nenhuma cobrança é iniciada pela nova página. A Agenda Essencial não foi modificada.

Pendências: validar a demonstração com visitante não autenticado, conferir a API do produto, corrigir os problemas do build/backend identificados na Vercel e integrar o cadastro comercial específico no Supabase sem sobrescrever `gestao-de-projetos`.

## Catálogo público — somente produtos Essenciais (30/12/2026)

A vitrine em `/#projetos` e `/projetos` mostra exclusivamente Agenda Essencial e Gestão de Projetos Essencial, com links para suas páginas e demonstrações. A navegação foi renomeada para “Produtos”. URLs públicas antigas no formato `/projetos/:slug` não exibem mais fichas comerciais legadas e direcionam o visitante ao catálogo Essencial. Referências aos projetos antigos na página de serviços foram retiradas.

Os registros antigos permanecem no Supabase e disponíveis para administração, sem exclusão ou mudança de status; o checkout e a Agenda Essencial permanecem preservados. O objetivo é apenas controlar o conteúdo público, sem alterar dados históricos.

## Ajuste de apresentação pública dos Essenciais

A grade de cards de produtos duplicada foi removida da página inicial. Os produtos permanecem apresentados nos destaques individuais Agenda Essencial e Gestão de Projetos Essencial, com acesso às páginas próprias e à demonstração. A âncora `#projetos` foi transferida para o primeiro destaque; `/projetos` redireciona para a seção correspondente da página inicial. O catálogo histórico continua preservado no Supabase e no painel administrativo, sem alterações em pagamentos ou outros produtos.
