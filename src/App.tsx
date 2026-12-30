import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import { ArrowUpRight, FolderKanban, PlayCircle, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Hero } from './sections/Hero'
import { Solutions } from './sections/Solutions'
import { Projects } from './sections/Projects'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { ProjectPage } from './pages/ProjectPage'
import { SolutionsPage } from './pages/SolutionsPage'
import { ContactPage } from './pages/ContactPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { WhatsAppButton } from './components/WhatsAppButton'
import { setPageSeo } from './utils/seo'
import { AuthProvider } from './admin/AuthContext'
import { AdminRoute } from './admin/AdminRoute'
import { AdminLoginPage } from './admin/AdminLoginPage'
import { AdminLayout } from './admin/AdminLayout'
import { AdminDashboard } from './admin/AdminDashboard'
import { AdminProjectDetailsPage, AdminProjectFormPage, AdminProjectsPage } from './admin/AdminProjects'
import { AdminImagesPage } from './admin/AdminImages'
import { AdminServiceDetailsPage, AdminServiceFormPage, AdminServicesPage } from './admin/AdminServices'
import { AdminContactsPage, AdminSettingsPage } from './admin/AdminSettings'
import { AdminChamadoTiMigrationPage } from './admin/AdminChamadoTiMigration'
import { AdminProjectMigrationPage } from './admin/AdminProjectMigration'
import { AdminCommercialFormPage, AdminCommercialPage } from './admin/AdminCommercial'
import { PublicScrollRestoration } from './components/PublicScrollRestoration'
import { PaymentResultPage } from './pages/PaymentResultPage'
import { AgendaEssencialPage } from './pages/AgendaEssencialPage'
import { AgendaEssencialTeaser } from './sections/AgendaEssencialTeaser'
import { AgendaPaymentStatusPage } from './pages/AgendaPaymentStatusPage'

const GESTAO_ESSENCIAL_DEMO_URL = 'https://gestao-projetos-essencial.vercel.app/demo'

function GestaoProjetosEssencialTeaser() {
  return <section className="agenda-feature-section" aria-labelledby="gestao-essencial-title">
    <div className="container agenda-feature-inner">
      <div className="agenda-feature-icon"><FolderKanban size={34} /></div>
      <div>
        <span className="eyebrow">Produto C2T · Gestão de projetos</span>
        <h2 id="gestao-essencial-title">Gestão de Projetos Essencial</h2>
        <p>Organize projetos, tarefas e equipes. Até 10 usuários e 30 projetos, com assinatura anual de R$ 99,90 e 15 dias de teste.</p>
      </div>
      <Link to="/gestao-projetos-essencial" className="button button-primary">Conhecer o sistema <ArrowUpRight size={17} /></Link>
    </div>
  </section>
}

function GestaoProjetosEssencialShowcase() {
  useEffect(() => setPageSeo('Gestão de Projetos Essencial | C2T Tecnologia', 'Gerencie projetos, tarefas e equipes em um só lugar. Conheça o sistema e acesse a demonstração gratuita.'), [])
  return <main className="agenda-product">
    <section className="agenda-product-hero">
      <div className="container agenda-product-head">
        <div className="agenda-product-copy">
          <Link to="/" className="back-link">← Voltar ao site C2T</Link>
          <span className="eyebrow">C2T Tecnologia · Gestão de projetos</span>
          <h1>Gestão de Projetos <em>Essencial.</em></h1>
          <p className="agenda-product-lead">Centralize seus projetos, acompanhe tarefas e prazos e organize o trabalho da sua equipe em um único sistema.</p>
          <div className="agenda-product-facts">
            <span><FolderKanban size={17} /> Projetos e tarefas</span>
            <span><Users size={17} /> Até 10 usuários</span>
            <span><ShieldCheck size={17} /> Acesso protegido</span>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href={GESTAO_ESSENCIAL_DEMO_URL} target="_blank" rel="noopener noreferrer"><PlayCircle size={18} /> Experimentar demonstração</a>
          </div>
        </div>
        <div className="agenda-product-price">
          <span className="eyebrow">Plano Essencial</span>
          <div className="agenda-product-amount">R$ 99,90<span>/ano</span></div>
          <p>15 dias de teste inicial · Assinatura anual</p>
          <div className="agenda-product-rule" />
          <ul>
            {['Até 10 usuários ativos', 'Até 30 projetos', 'Tarefas, etapas e prazos', 'Indicadores e acompanhamento de progresso', 'Permissões e colaboração'].map(item => <li key={item}><ShieldCheck size={16} />{item}</li>)}
          </ul>
          <p className="agenda-product-disclaimer">Contratação online em preparação. Nenhuma cobrança é realizada nesta página.</p>
        </div>
      </div>
    </section>
  </main>
}

function Home() { useEffect(() => setPageSeo('C2T Tecnologia | Soluções Digitais', 'C2T Tecnologia — Tecnologia que simplifica. Sistemas web, soluções empresariais, automação e consultoria em TI.')); return <><Header /><main><Hero /><Solutions /><AgendaEssencialTeaser /><GestaoProjetosEssencialTeaser /><Projects /><About /><Contact /></main><Footer /></> }
function NotFound() { return <><Header /><main className="not-found"><div className="container"><span className="eyebrow">404</span><h1>Página não encontrada.</h1><p>O endereço informado não existe.</p><a className="button button-primary" href="/#inicio">Voltar ao início</a></div></main><Footer /></> }
export default function App() { return <AuthProvider><PublicScrollRestoration /><Routes><Route path="/" element={<Home />} /><Route path="/gestao-projetos-essencial" element={<><Header /><GestaoProjetosEssencialShowcase /><Footer /></>} /><Route path="/agenda-essencial" element={<><Header /><AgendaEssencialPage /><Footer /></>} /><Route path="/agenda-essencial/comprar" element={<Navigate to="/agenda-essencial#comprar" replace />} /><Route path="/agenda-essencial/pagamento/sucesso" element={<><Header /><AgendaPaymentStatusPage kind="sucesso" /><Footer /></>} /><Route path="/agenda-essencial/pagamento/pendente" element={<><Header /><AgendaPaymentStatusPage kind="pendente" /><Footer /></>} /><Route path="/agenda-essencial/pagamento/recusado" element={<><Header /><AgendaPaymentStatusPage kind="recusado" /><Footer /></>} /><Route path="/solucoes" element={<><Header /><SolutionsPage /><Footer /></>} /><Route path="/contato" element={<><Header /><ContactPage /><Footer /></>} /><Route path="/privacidade" element={<><Header /><PrivacyPage /><Footer /></>} /><Route path="/projetos" element={<><Header /><main><Projects /></main><Footer /></>} /><Route path="/projetos/:slug" element={<><Header /><ProjectPage /><Footer /></>} /><Route path="/pagamento/sucesso" element={<PaymentResultPage kind="success" />} /><Route path="/pagamento/pendente" element={<PaymentResultPage kind="pending" />} /><Route path="/pagamento/recusado" element={<PaymentResultPage kind="failure" />} /><Route path="/admin/login" element={<AdminLoginPage />} /><Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}><Route index element={<AdminDashboard />} /><Route path="projetos" element={<AdminProjectsPage />} /><Route path="projetos/novo" element={<AdminProjectFormPage />} /><Route path="projetos/:id" element={<AdminProjectDetailsPage />} /><Route path="projetos/:id/editar" element={<AdminProjectFormPage />} /><Route path="imagens" element={<AdminImagesPage />} /><Route path="migracoes/chamado-ti" element={<AdminChamadoTiMigrationPage />} /><Route path="migracoes/agenda" element={<AdminProjectMigrationPage slug="agenda" />} /><Route path="migracoes/gestao-de-projetos" element={<AdminProjectMigrationPage slug="gestao-de-projetos" />} /><Route path="servicos" element={<AdminServicesPage />} /><Route path="servicos/novo" element={<AdminServiceFormPage />} /><Route path="servicos/:id" element={<AdminServiceDetailsPage />} /><Route path="servicos/:id/editar" element={<AdminServiceFormPage />} /><Route path="comercial" element={<AdminCommercialPage />} /><Route path="comercial/:projectId" element={<AdminCommercialFormPage />} /><Route path="configuracoes" element={<AdminSettingsPage />} /><Route path="contatos" element={<AdminContactsPage />} /><Route path="*" element={<AdminDashboard />} /></Route><Route path="*" element={<NotFound />} /></Routes><WhatsAppButton /></AuthProvider> }
