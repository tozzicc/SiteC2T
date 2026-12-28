# Agenda Essencial — venda C2T e ativação no sistema

## Estratégia comercial
A C2T vende o produto **Agenda Essencial**, separado do projeto legado **Agenda**, pelo preço fixo de **R$ 99,90/ano**. A aplicação Agenda Essencial não cobra clientes diretamente. O estabelecimento recebe um convite de ativação após confirmação de pagamento validado no C2T.

O benefício dos **15 dias de teste** é informado no material comercial existente; a implementação atual de compra antecipada ativa 12 meses pagos imediatamente. A regra exata de início do período gratuito para compras antecipadas deve ser homologada antes de ativar pagamentos.

## Estrutura entregue
- Página pública `/agenda-essencial` e destaque na página inicial do C2T.
- Função `create-agenda-essencial-order`, isolada das vendas de projetos C2T.
- Tabela privada `public.agenda_essencial_orders` com idempotência e separação por oferta.
- Webhook `agenda-essencial-webhook`, que valida HMAC do Mercado Pago e consulta a Orders API.
- Ativação assinada por HMAC servidor-servidor enviada para `/api/integrations/c2t/activate` da Agenda.
- Retorno `/agenda-essencial/pagamento/{sucesso,pendente,recusado}` e consulta `get-agenda-essencial-status`.
- Sem novo provedor de pagamentos e sem expor chaves no frontend.

## Configuração para homologação

### Supabase C2T — secrets das Edge Functions (nunca no Git)
`MERCADOPAGO_ACCESS_TOKEN` — credencial **de teste** válida para o ambiente.

`MERCADOPAGO_WEBHOOK_SECRET` — segredo do webhook próprio da Agenda Essencial.

`MERCADOPAGO_ENVIRONMENT=test` — durante homologação.

`AGENDA_CHECKOUT_ENABLED=true` — **somente durante homologação isolada de testes**.

`AGENDA_CHECKOUT_LIVE_ENABLED=false` — exigido para deixar compras reais bloqueadas.

`AGENDA_ACTIVATION_URL=https://<host-staging-da-agenda>/api/integrations/c2t/activate` — URL exata de servidor, sem autenticação interativa Vercel; acesso restrito pelo HMAC.

`AGENDA_C2T_SHARED_SECRET` — segredo exclusivo e aleatório (mínimo 32 caracteres), idêntico ao configurado na Agenda. Não reutilizar JWT_SECRET ou tokens do Mercado Pago.

`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` — administrados pelo Supabase. Service role nunca vai para Vite.

Webhook do Mercado Pago, na **aplicação de teste**: `https://vppzptwrddhxnxidsoho.supabase.co/functions/v1/agenda-essencial-webhook` para evento `order`. Não substituir webhook já usado pelo C2T.

### Vercel Agenda (staging)
`C2T_ACTIVATION_ENABLED=true` após configurar o segredo do C2T.

`C2T_ACTIVATION_SECRET` — exatamente igual ao `AGENDA_C2T_SHARED_SECRET` do Supabase, armazenado cifrado.

`C2T_PAYMENT_MODE=test`.

`MERCADO_PAGO_ENABLED=false` e `INITIAL_PURCHASE_ENABLED=false` — continuar sem checkout na Agenda.

### Vercel Site C2T (Preview/Production)
`VITE_AGENDA_ESSENCIAL_CHECKOUT_ENABLED=false` até homologar checkout e ativação.

`VITE_AGENDA_ESSENCIAL_CHECKOUT_URL=https://vppzptwrddhxnxidsoho.supabase.co/functions/v1/create-agenda-essencial-order`.

`VITE_AGENDA_ESSENCIAL_STATUS_URL=https://vppzptwrddhxnxidsoho.supabase.co/functions/v1/get-agenda-essencial-status`.

Variáveis `VITE_` são públicas: não incluir segredos.

## Teste completo obrigatório antes de habilitar a venda automática
1. Aplicar migration nova e verificar RLS, privilégios e ausência de dados em pedidos.
2. Confirmar variáveis exclusivamente de teste nos ambientes corretos, webhook separado e domínio liberado.
3. Criar pedido de teste real via navegador, sem credenciais ou dados de terceiros.
4. Confirmar HMAC do Mercado Pago, id da Order, BRL e R$ 99,90 com Orders API.
5. Verificar registro do pedido e transição para `approved` somente após confirmação.
6. Enviar HMAC exclusivo do C2T para Agenda e validar criação de estabelecimento, assinatura de 12 meses e convite por e-mail.
7. Aceitar convite como novo administrador e configurar horários/serviços/profissionais.
8. Repetir webhook e pedido: nenhum estabelecimento, assinatura ou convite duplicado.
9. Testar pagamento pendente, rejeitado, webhook falsificado, callback manipulado, tentativas de reenvio e falha de SMTP.
10. Validar mudança para produção, backup/rollback, monitoramento e retenção.

**NO-GO para checkout automático até os 10 itens estarem aprovados.** A página C2T pode oferecer **solicitação manual de contratação** enquanto o checkout automático estiver desativado. O vendedor deve confirmar o pagamento antes de ativar manualmente qualquer estabelecimento.

## Observações
- A integração com a Agenda contém ativação da contratação inicial; renovação automática por compra realizada no C2T ainda precisa de fluxo próprio validado.
- Não substituir o checkout legado do C2T, nem misturar projetos, pedidos, clientes ou chaves de idempotência dos dois produtos.
- Staging da Agenda protegido por SSO pode impedir chamada servidor-servidor do Supabase até estabelecer uma rota acessível com a verificação HMAC ativa.
