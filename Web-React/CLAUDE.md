# MyBusiness Sales Manager — Frontend React

## Memória do Projeto

A pasta `memory/` na raiz deste diretório contém o histórico de decisões, padrões e feedbacks acumulados ao longo do desenvolvimento. **Leia o `memory/MEMORY.md` no início de cada sessão** para ter contexto sobre o que já foi decidido e evitar repetir erros anteriores.

## Stack

- **Vite** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (plugin nativo Vite, sem tailwind.config.js)
- **React Router v7** (SPA)
- **TanStack Query v5** (server state, cache, loading states)
- **React Hook Form** + **Zod** (formulários e validação)
- **Axios** (HTTP client)
- **react-hot-toast** (notificações)
- **Recharts** (gráficos)
- **lucide-react** (ícones)
- **i18next** + **react-i18next** (traduções: pt-BR, en, es)

## API

Base URL configurada em `src/shared/api/http.ts`:
```
https://mybusiness-api.caiquerawos.com/
```
O backend é um NestJS em `../Api/` com 14 módulos REST. O frontend chama a API diretamente — não há camada PHP intermediária.

## Arquitetura: Feature-Based (Bulletproof-React)

Referência: https://github.com/alan2207/bulletproof-react

### Regra de subpastas dentro de features

Features com **múltiplos sub-domínios** usam subpastas. Features com **domínio único** ficam flat.

| Feature | Estrutura | Motivo |
|---------|-----------|--------|
| `dashboard/` | flat | domínio único |
| `clientes/` | flat | domínio único |
| `loja/` | flat | domínio único |
| `conta/` | flat | domínio único |
| `controle-ponto/` | flat | domínio único |
| `produtos/` | subpastas | produto + categoria + regra-fiscal |
| `vendas/` | subpastas | venda + venda-item + cupom + relatorios |
| `financeiro/` | subpastas | contas-pagar + contas-receber + pagamento + status-pagamento |

**Sidebar espelha essa estrutura:** features com subpastas viram grupos colapsáveis no menu lateral.

### Estrutura de pastas

```
src/
├── app/
│   ├── App.tsx          # Só providers (QueryClient, Toaster)
│   └── router.tsx       # Todas as rotas centralizadas
│
├── features/            # Código organizado por domínio de negócio
│   ├── dashboard/       # flat — domínio único
│   ├── clientes/        # flat — domínio único
│   ├── loja/            # flat — domínio único
│   ├── produtos/        # subpastas: produto/ + categoria/ + regra-fiscal/
│   ├── vendas/          # subpastas: venda/ + venda-item/ + cupom/ + relatorios/
│   ├── financeiro/      # subpastas: contas-pagar/ + contas-receber/ + pagamento/ + status-pagamento/
│   └── loja/
│
└── shared/              # Código compartilhado entre features
    ├── api/http.ts      # Instância axios (só isso aqui)
    ├── components/
    │   ├── ui/          # Design system: Button, Input, Select, Card, Modal, Badge, Table
    │   └── layout/      # Layout, Sidebar
    └── lib/utils.ts     # cn(), formatCurrency(), formatDate()
```

### Estrutura interna de cada feature

Feature **flat** (domínio único):
```
features/clientes/
├── api.ts           # Chamadas HTTP (axios). Sem lógica de estado.
├── hooks.ts         # useQuery/useMutation. Sem JSX, sem toast.
├── schemas.ts       # Schemas Zod de validação de formulário.
├── types.ts         # Interfaces TypeScript do domínio.
├── ClienteForm.tsx  # Componente de formulário — só JSX + props, sem fetch.
├── ClienteTable.tsx # Componente de tabela — só JSX + props, sem fetch.
└── index.tsx        # Exporta as pages (porta de entrada da feature).
```

Feature **com subpastas** (múltiplos sub-domínios):
```
features/financeiro/
├── contas-pagar/
│   ├── types.ts, api.ts, hooks.ts
│   └── ContasPagarPage.tsx
├── contas-receber/
│   ├── types.ts, api.ts, hooks.ts
│   └── ContasReceberPage.tsx
├── pagamento/
│   ├── types.ts, schemas.ts, api.ts, hooks.ts
│   ├── PagamentoForm.tsx, PagamentoTable.tsx
│   └── PagamentoPage.tsx
├── status-pagamento/
│   ├── types.ts, schemas.ts, api.ts, hooks.ts
│   ├── StatusPagamentoForm.tsx, StatusPagamentoTable.tsx
│   └── StatusPagamentoPage.tsx
├── ContaForm.tsx    # Componente compartilhado entre contas-pagar e contas-receber
├── ContaTable.tsx   # Componente compartilhado
├── schemas.ts       # Schema compartilhado (contaSchema)
├── types.ts         # Barrel re-export de todos os tipos do feature
└── index.tsx        # Exporta as 4 pages
```

**Barrel de types na raiz do feature** (`financeiro/types.ts`):
```ts
// Permite que outros features importem de '../financeiro/types' sem saber a subpasta
export type { Pagamento } from './pagamento/types'
export type { StatusPagamento } from './status-pagamento/types'
```

## Regras de Arquitetura

### 1. Separação de responsabilidades (a mais importante)

| Arquivo | O que FAZ | O que NÃO FAZ |
|---------|-----------|----------------|
| `api.ts` | Chamadas HTTP, retorna Promise | Estado, cache, JSX |
| `hooks.ts` | useQuery/useMutation, invalida cache | JSX, toast, navegação |
| `Form.tsx` / `Table.tsx` | Renderiza JSX, recebe props | Fetch de dados, useQuery |
| `index.tsx` (page) | Usa hooks, compõe componentes, chama toast | Lógica HTTP direta |

### 2. Fluxo unidirecional de dependências

```
shared/  →  features/  →  app/
```

- `shared/` não importa de `features/`
- `features/` não importa de `app/`
- `app/` importa apenas o `index.tsx` de cada feature

### 3. Features não importam entre si — exceto tipos

Features são isoladas. A única exceção permitida são **tipos TypeScript**:

```ts
// ✅ Correto — vendas importa TIPO de clientes
// features/vendas/types.ts
import type { Cliente } from '../clientes/types'

// ❌ Errado — vendas importando hooks ou componentes de clientes
import { useClientes } from '../clientes/hooks'
import { ClienteTable } from '../clientes/ClienteTable'
```

### 4. Componentes Form/Table são "burros" (presentational)

Recebem dados e callbacks via props. Nunca fazem fetch interno.

```tsx
// ✅ Correto
function ClienteForm({ onSubmit, isPending, defaultValues }: ClienteFormProps) { ... }

// ❌ Errado — componente fazendo fetch próprio
function ClienteForm() {
  const { mutate } = useMutation(...)  // não deve estar aqui
}
```

### 5. Toast fica na Page (index.tsx), não nos hooks

Hooks são camada de dados — não têm responsabilidade de UI.

```ts
// ✅ Correto — page chama toast
createMutation.mutate(data, {
  onSuccess: () => toast.success('Salvo!'),
  onError: () => toast.error('Erro ao salvar.'),
})

// ❌ Errado — hook chamando toast
export function useCreateCliente() {
  return useMutation({
    onSuccess: () => toast.success('...')  // não deve estar aqui
  })
}
```

### 6. Router importa apenas de features/*/index.tsx

```ts
// ✅ Correto — importa a "porta de entrada" da feature
import { ClientesPage } from '../features/clientes'

// ❌ Errado — importa arquivo interno da feature
import { ClientesPage } from '../features/clientes/ClientesPage'
```

### 7. Todo texto visível passa pelo i18n

O app tem três idiomas: **português (`pt-BR`, padrão), inglês (`en`) e espanhol (`es`)**, com **i18next + react-i18next**. Sem escolha salva, o app abre **sempre em português**, independente do idioma do navegador. A escolha fica salva no navegador (`localStorage.idioma`).

**Onde o usuário escolhe idioma e tema:** em "Minha conta" (cards "Idioma" e "Aparência") e, antes de entrar, no canto superior direito do login e do cadastro (`shared/components/layout/PreferenciasRapidas.tsx`). A sidebar não tem esses controles.

- **Onde ficam as traduções:** texto compartilhado em `src/shared/i18n/locales/{pt-BR,en,es}.json` (namespace `common`); texto de uma feature em `src/features/<feature>/locales/{pt-BR,en,es}.json` (namespace = nome da pasta da feature). Os arquivos são carregados automaticamente por `import.meta.glob`, sem registro manual.
- **No componente:** `const { t } = useTranslation('<feature>')` e `t('chave')`. Nada de texto fixo em JSX, `label`, `placeholder`, `title`, toast ou `aria-label`.
- **Validação (Zod):** a mensagem do schema é a chave com namespace, ex.: `z.string().email('auth:validation.emailInvalid')`. `Input` e `Select` traduzem o `error` sozinhos.
- **Os três idiomas sempre juntos:** toda chave nova vai nos três arquivos. O teste `src/shared/i18n/i18n.spec.ts` falha se algum idioma tiver chaves diferentes do `pt-BR`.
- **Testes rodam em português** (`src/test/setup.ts` força `pt-BR` antes de cada teste), então as asserções continuam com o texto em português.
- **Nomes de idioma** no seletor ficam sempre no próprio idioma ("Português", "English", "Español").
- **Datas e números seguem o idioma:** `formatCurrency` e `formatDate` (`shared/lib/utils.ts`) já usam o idioma ativo. Em outras formatações (`toLocaleDateString`, `Intl`...), usar `i18n.language`, nunca `'pt-BR'` fixo.
- **Campos de data usam `DateInput`** (`shared/components/ui/DateInput.tsx`), nunca `<input type="date">`: o campo nativo segue o idioma do navegador, não o do app. O `DateInput` mostra o formato do idioma (`dd/mm/aaaa` ou `mm/dd/yyyy`), tem calendário (react-day-picker) com meses e dias da semana traduzidos e recebe/devolve a data em ISO (`yyyy-MM-dd`), como o campo nativo. Em formulário com react-hook-form, usar `Controller` (não `register`) e `defaultValues` com `''` para o campo, senão a mensagem de "obrigatório" do Zod não aparece.
- **Moeda é da loja, não do idioma:** BRL, USD ou EUR, escolhida pelo dono em "Minha Loja" (card "Moeda") e salva no backend (`tenant.moeda`). Vem na sessão (`tenant.moeda`) e o `AuthProvider` aplica com `definirMoeda` (`shared/lib/moeda.ts`). Todo valor em dinheiro passa por `formatCurrency` (símbolo da loja, formato do idioma); nunca escrever `R$` fixo. Para só o símbolo, `simboloMoeda()`. Trocar a moeda não converte valores, só muda símbolo e formato. O cupom fiscal segue a mesma regra: moeda da loja, formato do idioma.
- **Não traduzir:** marca (MyBusiness Sales Manager), dados do usuário e siglas/nomes fiscais brasileiros (CPF/CNPJ, IE, NCM, ICMS, PIS, COFINS, IPI, NFC-e, IBPT). O cupom fiscal é traduzido como o resto do app: textos, moeda, datas e percentuais seguem o idioma; só as siglas ficam como estão.
- **Texto gerado pelo backend vem como tag** (`i18n:CODIGO`, ex.: a descrição `i18n:SALE_ENTRY` da conta a receber criada pela venda). Exibir sempre com `traduzirTextoSistema(valor)` (`shared/lib/system-text.ts`), que traduz `systemTexts.<CODIGO>` (namespace `common`) e devolve texto digitado pelo usuário sem mudança. Em formulário de edição, mostrar o texto traduzido e, se o usuário salvar sem alterar, devolver a tag original (ver `ContaForm`). Lista de códigos: `../Api/src/shared/i18n/system-text.ts`.

### 8. Cores pelo tema (modo claro/escuro)

O app tem modo **claro (padrão)**, **escuro** e **sistema** (segue o sistema operacional). Sem escolha salva, abre sempre no claro. A escolha fica em `localStorage.tema`; `ThemeProvider` (`shared/context/ThemeContext.tsx`) aplica a classe `dark` no `<html>`, e um script em `index.html` faz isso antes do React para não piscar branco.

- **Não usar cinzas/branco fixos** (`bg-white`, `text-gray-900`, `border-gray-200`...). Usar as cores por função definidas em `src/index.css`, que já trocam no escuro:

| Uso | Classe |
|---|---|
| Fundo da página | `bg-page` |
| Cards, tabelas, inputs | `bg-surface` (`-subtle`, `-muted`, `-strong`, `-stronger` para variações) |
| Texto principal / secundário | `text-fg`, `text-fg-soft`, `text-fg-secondary`, `text-fg-muted`, `text-fg-faint` |
| Bordas | `border-line` (`-subtle`, `-strong`, `-stronger`) |

- Cores de destaque com fundo claro (ex.: `bg-amber-50`, `bg-red-100`) precisam de uma variante `dark:` (ex.: `dark:bg-amber-500/10`).
- **Exceções:** a sidebar é escura nos dois modos (cinzas fixos) e o cupom fiscal é sempre branco com texto preto (papel).
- **Impressão:** o `@media print` em `src/index.css` devolve as cores do modo claro, então relatórios impressos no modo escuro saem com texto escuro no papel branco. Token novo de cor precisa do valor claro também nesse bloco.

### 9. Erro da API é traduzido pelo código, nunca exibido cru

O app é traduzido (português, inglês e espanhol). Quando o backend manda uma mensagem que pode aparecer para o usuário, ela vem com um código: `{ code, message }`. O `message` é sempre em inglês e serve só de fallback/log.

- Exibir com `getApiErrorMessage(error, t('mensagemGenerica'))` (`src/shared/lib/api-error.ts`): traduz `apiErrors.<CODIGO>` (namespace `common`) e, sem código conhecido, usa a mensagem genérica da própria tela.
- Nunca mostrar `error.response.data.message` diretamente.
- Lista de códigos: `../Api/src/shared/errors/user-error.ts` (`USER_ERRORS`). Código novo lá exige a tradução nos três idiomas aqui.
- Se uma tela passar a exibir uma mensagem da API que hoje não exibe (ex.: os 409 de exclusão com vínculo), o backend precisa criar o código antes.

## Agrupamento de Features (decisão de design)

| Feature | Estrutura | Contém |
|---------|-----------|--------|
| `dashboard` | flat | Gráfico de vendas + cards de métricas |
| `clientes` | flat | CRUD de clientes |
| `loja` | flat | Dados cadastrais da loja + chave de API (só o dono) |
| `conta` | flat | Conta do usuário logado: alterar senha + sair |
| `controle-ponto` | flat | Marcações de ponto dos últimos 7 dias por funcionário (crachá) |
| `produtos` | subpastas | `produto/` + `categoria/` + `regra-fiscal/` |
| `vendas` | subpastas | `venda/` + `venda-item/` + `cupom/` + `relatorios/` |
| `financeiro` | subpastas | `contas-pagar/` + `contas-receber/` + `pagamento/` + `status-pagamento/` |

## React vs Angular (contexto para devs vindos do Angular)

No Angular, o template fica em `.component.html` separado do `.component.ts`.

No React, **JSX é o template** — eles vivem juntos no `.tsx`. Isso é intencional e é o padrão universal do React.

A separação de concerns em React acontece em outro nível:

| Angular | React (nesta arquitetura) |
|---------|--------------------------|
| `.component.html` | `ClienteForm.tsx` (JSX = template) |
| `.component.ts` | `hooks.ts` (lógica de estado) |
| `service.ts` | `api.ts` (chamadas HTTP) |
| `model.ts` | `types.ts` + `schemas.ts` |

## Comandos

```bash
npm run dev       # Dev server em http://localhost:5173
npm run build     # Build de produção (gera dist/)
npm run preview   # Preview do build
npm run test      # Roda a suíte de testes uma vez (CI-friendly)
npm run test:watch  # Vitest em modo watch
npm run test:cov    # Roda com coverage (v8)
```

## Testes

**Vitest + React Testing Library** (`jsdom`). Config em `vite.config.ts` (bloco `test`), setup global em `src/test/setup.ts` (importa os matchers do `@testing-library/jest-dom`).

- Arquivo de teste fica ao lado do arquivo testado, sufixo `.spec.ts`/`.spec.tsx` (mesma convenção do `../Api`).
- Componente: renderiza com `render()` e consulta via `screen.getByLabelText`/`getByText`/`getByRole` — nunca `container.querySelector` como primeira opção. Isso só funciona porque `Input`/`Select` (`shared/components/ui/`) geram `id` via `useId()` quando não recebem um explícito, associando `label`/`input` — não remover esse `useId()`, é o que permite `getByLabelText` funcionar em qualquer formulário do app.
- Hook/contexto (ex: `useAuth`) que um componente depende: mockar com `vi.mock('caminho/do/contexto', () => ({ useAuth: vi.fn() }))` e configurar o retorno por teste com `vi.mocked(useAuth).mockReturnValue(...)`. Evitar `as any` no mock — tipar com `as unknown as ReturnType<typeof useAuth>` (o eslint bloqueia `any` explícito).
- Schema Zod: testar direto com `schema.safeParse(...)`, sem precisar renderizar nada.
- `react-router-dom`: componentes com `NavLink`/`useNavigate` precisam de `<MemoryRouter>` por fora; pra espiar `useNavigate` sem perder o `NavLink` real, mockar parcialmente com `importOriginal()`.
