# ET-16 — Light Mode e Dark Mode

## Arquitetura

O tema é controlado por um único `ThemeProvider` em `src/context/ThemeContext.tsx`, compartilhado pelo site público, login e painel administrativo. O hook `useTheme` expõe o tema atual e a alternância sem recarregar a página. O controle visual fica em `src/components/ThemeToggle.tsx` e usa os ícones `Sun` e `Moon` já presentes no projeto.

## Preferência e persistência

`src/context/theme.ts` usa a chave `c2t:theme` no `localStorage`. Valores inválidos ou armazenamento indisponível são tratados com segurança. Na primeira visita, o tema segue `prefers-color-scheme`; após uma escolha manual, ela é restaurada entre rotas, login/logout e atualizações. Enquanto não houver escolha manual, mudanças do sistema são acompanhadas.

Para evitar flash, `index.html` aplica o tema antes do carregamento do React ao atributo `data-theme` do elemento `html`, sincronizando também `color-scheme` e a meta tag `theme-color`.

## Tokens e estilos

O dark mode preserva o fundo tecnológico original, superfícies escuras e ciano C2T. O light mode usa superfícies brancas, fundo azul-neutro claro, textos escuros, bordas suaves e o mesmo ciano como destaque. Os estilos são seletivos por `html[data-theme='light']`; imagens e logotipos não sofrem inversão ou filtros.

## Áreas adaptadas

Header e menu mobile públicos, páginas institucionais, catálogo e detalhes de projetos, galerias, formulários, privacidade, retorno de pagamento, 404, login administrativo, sidebar, cabeçalho e telas administrativas compartilham a mesma preferência.

## Validação

O teste `tests/theme.test.ts` cobre preferência salva, fallback do sistema, persistência, aplicação de `data-theme`, `color-scheme`, meta `theme-color`, valores inválidos e armazenamento indisponível. Build, lint, testes existentes e `git diff --check` devem ser executados antes da entrega.

## Padrão C2T

Futuros produtos C2T devem oferecer tema claro e escuro, com preferência escolhida pelo usuário e fallback para a preferência do sistema.

## Limitações conhecidas

A análise de dependências mantém as 13 vulnerabilidades já reportadas pelo npm (10 moderadas, 2 altas e 1 crítica). Esta ET não executa `npm audit fix`, não atualiza dependências, não altera banco, APIs, Supabase ou pagamentos.
