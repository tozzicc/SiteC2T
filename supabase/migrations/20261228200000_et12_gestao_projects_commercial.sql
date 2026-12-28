-- ET-12: oferta do Gestão de Projetos Essencial e retorno de provisionamento.
-- Aplicar somente no Supabase do Site C2T após revisão; não altera Agenda Essencial.

alter table public.checkout_order_attempts
  add column if not exists provisioning_status text,
  add column if not exists provisioning_link text,
  add column if not exists provisioned_tenant_id uuid;

update public.projects
set title = 'Gestão de Projetos Essencial',
    subtitle = 'Organização comercial de equipes, projetos, tarefas, prazos e indicadores.',
    short_description = 'Uma plataforma essencial para organizar projetos, equipes, atividades e prazos em um só lugar.',
    description = 'O Gestão de Projetos Essencial centraliza projetos, etapas, tarefas, prazos, colaboração, permissões e indicadores para que equipes acompanhem o trabalho com clareza.',
    features = array['Até 10 usuários ativos', 'Até 30 projetos', 'Etapas, tarefas, subtarefas e checklists', 'Cronograma, marcos e acompanhamento de progresso', 'Dashboards, comentários e permissões'],
    updated_at = timezone('utc', now())
where slug = 'gestao-de-projetos';

update public.project_pricing pp
set title = 'Assinatura anual',
    description = 'Acesso anual ao Gestão de Projetos Essencial para organizar equipes, atividades, etapas e prazos.',
    setup_price = 99.90,
    recurring_price = null,
    included_features = array['Até 10 usuários ativos', 'Até 30 projetos', 'Gestão de etapas, tarefas e prazos', 'Dashboards e indicadores', 'Gestão de permissões e colaboração'],
    commercial_terms = 'Assinatura anual de R$ 99,90, com teste gratuito de 15 dias. A renovação depende de nova contratação ou autorização comercial específica.',
    support_terms = 'Suporte técnico conforme as condições comerciais do produto. Personalizações e integrações adicionais serão avaliadas separadamente.',
    cta_label = 'Contratar agora',
    is_active = true,
    show_price = true
from public.projects p
where p.id = pp.project_id
  and p.slug = 'gestao-de-projetos'
  and pp.pricing_type = 'implementation';

do $$
begin
  if not exists (
    select 1 from public.projects p
    join public.project_pricing pp on pp.project_id = p.id
    where p.slug = 'gestao-de-projetos' and pp.pricing_type = 'implementation'
  ) then
    raise exception 'ET-12: oferta implementation do projeto gestao-de-projetos não foi encontrada; nenhuma oferta foi criada automaticamente';
  end if;
end $$;
