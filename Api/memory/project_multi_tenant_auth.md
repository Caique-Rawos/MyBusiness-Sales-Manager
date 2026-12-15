---
name: project-multi-tenant-auth
description: Arquitetura de multi-tenancy (schema-per-tenant) + autenticação JWT + RBAC introduzida na branch feature/multi-tenant-auth
metadata:
  type: project
---

Loja = tenant. Cada loja tem seu próprio schema Postgres, criado no signup. Login obrigatório (JWT) em toda rota, permissões customizadas por usuário.

## Dois grupos de dados, duas conexões

- **Catalog** (schema `catalog` — configurável via `TYPEORM_CATALOG_SCHEMA`, default `catalog`; conexão default do `app.module.ts`): `tenant`, `usuario`, `papel`, `permissao`, `papel_permissao`, `usuario_papel`, `refresh_token`, `chave_api`. Entidades em `src/modules/auth/`, `src/modules/tenant/` e `src/modules/chave_api/`. Nunca é roteado por tenant — sempre a mesma conexão. Movido de `public` pra liberar `public` pro sistema 2.0 legado rodar no mesmo banco durante a migração (ver `CATALOG_SCHEMA` em `src/shared/database/typeorm-options.ts`, mesmo gotcha de search_path do item abaixo — `ensureSchemaExists` roda no boot do `main.ts` e antes das migrations de catalog via CLI, já que `CREATE SCHEMA` não acontece sozinho).
- **Negócio** (schema por tenant, ex. `tenant_3`): os 15 módulos existentes (categoria, cliente, venda, etc). Roteado dinamicamente por `TenantContextService`.

Arrays explícitos em `src/shared/entities/{catalog,tenant}-entities.ts` — **todo entity novo precisa ser adicionado no array certo manualmente** (não é mais glob automático).

## Migrations: duas streams, não uma

`src/migrations/catalog/` (rodada uma vez, contra o schema `catalog`) e `src/migrations/tenant/` (rodada sob demanda, uma vez por schema de tenant real — `tenant_1`, `tenant_2`...). CLIs: `npm run migration:generate:catalog` / `:tenant` (ambos chamam `db:ensure-catalog-schema` antes, via `&&`). **Nunca gerar uma migration combinada** — cada stream tem seu próprio `data-source-{catalog,tenant}.ts`. `public` não recebe mais nada do 3.0 — é tratado como território do sistema 2.0 legado enquanto os dois convivem no mesmo banco.

## Roteamento de conexão (o coração do isolamento)

`TenantConnectionRegistryService` mantém um `Map<schema, DataSource>`, criado sob demanda. `TenantContextService.getRepository(Entity)` é **síncrono** — depende do `DataSource` já estar no cache. Por isso `JwtAuthGuard` chama `ensureDataSource(schema)` (async) **antes** de popular o contexto, garantindo que qualquer repository chamado depois já ache a conexão pronta.

**Gotcha que já mordeu uma vez:** a opção `schema` do TypeORM só prefixa queries geradas via QueryBuilder/Repository. Migration com SQL cru (`CREATE TABLE "categoria"`) ignora isso e vai pro `search_path` da sessão. Sem setar `extra.options: '-c search_path=...'` na conexão, toda migration de tenant cai sempre em `public`. Ver `TenantConnectionRegistryService.createDataSource`.

## Contexto de tenant não atravessa fila BullMQ

`nestjs-cls` só existe dentro do ciclo de vida de uma request HTTP. Todo `queue.add()` que ficar disponível numa request precisa incluir `schema`/`tenantId` no payload (lidos de `tenantContext.getTenant()`), e todo `*Processor.process(job)` precisa rechamar `tenantContext.runWithTenant({schema, tenantId}, () => ...)` antes de tocar em qualquer repository. Já feito em `VendaProcessor`, `EstoqueProcessor`, `ContasReceberProcessor` — **qualquer processor novo precisa do mesmo tratamento**.

## Auth: JWT + refresh token

Access token JWT (15min, payload `{sub, tenantId, schema, permissions[]}`) + refresh token opaco (7 dias, hash sha256 em `refresh_token`, cookie httpOnly em `/auth/*`, sempre rotacionado a cada uso). `@Public()` isenta rotas do guard global; sem isso, toda rota exige token válido.

## RBAC: aplicado nos 15 controllers de negócio + gestão de usuário/papel

`PermissionGuard` + `@RequirePermission(PERMISSOES.MODULO.acao)` (`src/modules/auth/application/permission-catalog.ts`) travam cada rota. 54 permissões (cada módulo declara em `acoes` só as que algum endpoint usa; tirar uma do catálogo exige também uma migration de catalog, porque o seed só adiciona; módulo `paginas` removido — comportamento do 2.0, sem uso no 3.0/front) seedadas no boot (`PermissionSeedService`). `PermissaoChave` é um template literal type derivado das mesmas listas — digitar uma chave inválida quebra o build.

**`isOwner` (implementado, Task 8 concluída)**: coluna `isOwner` no `usuario`, `true` só pra quem faz o signup, nunca editável depois. `PermissionGuard.canActivate` checa `request.user?.isOwner` **antes** de olhar `permissions[]` — se `true`, libera direto. Resolve o problema de o papel de administrador criado no signup ser só uma fotografia das permissões do momento do signup (feature nova = permissão nova que o admin de um tenant já existente não ganha automaticamente via `papel_permissao`). Endpoints de gestão (`/usuarios`, `/papeis`, `/permissoes`, todos em `src/modules/auth/presentation/`) protegem exclusão do próprio dono (`BadRequestException`) e auto-exclusão, além do vínculo papel↔usuário (ver `project_delete_validation_patterns.md`).

## Senhas e papéis: quem pode o quê

- **Criar/editar/excluir papel: só o dono** (`OwnerGuard`); a aba Papéis só aparece para ele. `papel:listar` serve para ver os papéis ao atribuí-los.
- **Atribuir papéis a um usuário**: dono, ou `usuario:editar` + `papel:listar`. Ninguém altera os próprios papéis. Em `POST /usuarios` sem essas permissões, `papelIds` é ignorado em silêncio.
- Todo `papelIds` recebido é validado contra o tenant do usuário logado (`validarPapeisDoTenant`): `papel` fica no catalog, compartilhado entre lojas, então o id sozinho não garante isolamento.
- Limitação aceita: quem pode criar usuários e atribuir papéis consegue criar outra conta com mais permissões que a sua.
- `PUT /usuarios/me/senha`: qualquer usuário, exige a senha atual. Senha atual errada responde **400, não 401** (o interceptor do front trata 401 como sessão expirada).
- `PUT /usuarios/:id/senha`: só o dono, só usuários do mesmo tenant, nunca ele mesmo.
- Toda troca de senha revoga os refresh tokens do usuário; a troca da própria senha emite um cookie novo para manter a sessão atual. O access token já emitido vale até expirar (15min).

## Chave de API (POSTs externos)

`POST` de `cracha-rfid`, `controle-ponto` e `contagem-cliente` são chamados por serviço externo: usam `@AutenticarPorChaveApi()` (header `X-API-Key`) e **não aceitam JWT**. Os `GET` continuam com JWT + permissão. O tenant vem só da chave, nunca do payload.

- Chave aleatória (`mbk_...`), sem expiração; só o hash sha256 fica em `catalog.chave_api`, e o valor aparece uma única vez, ao gerar.
- Uma chave por loja, garantida por `UNIQUE("tenantId")`: gerar faz upsert, o que revoga a anterior na hora.
- `GET`/`POST /chave-api` só para o dono (`OwnerGuard`); não há permissão equivalente em papel.
- Módulo que usar o decorator precisa importar `ChaveApiModule`.

## Signup self-service

`POST /tenants/signup` (público): valida e-mail único → cria `tenant` → `CREATE SCHEMA` → migra → cria a primeira `Loja` (reaproveita `LojaService.create()` sem nenhuma mudança, rodando dentro do contexto do novo schema) → cria usuário (`isOwner: true`) + papel de administrador com todas as permissões (nome gravado como a tag `i18n:ADMIN_ROLE`, traduzida no front) → devolve já logado.

## Convidado (loja de demonstração)

`POST /auth/convidado` (público, sem senha) entra na conta com `usuario.isConvidado = true`. Só existe uma, garantida por índice único parcial, dona de um tenant próprio.

- `ConvidadoSeedService` cria a conta e a loja no boot se não existirem; num banco vazio, é o tenant 1. A senha é aleatória e descartada: ninguém entra por `/auth/login`.
- A senha nunca muda: `AuthService.trocarSenha`, por onde passa toda troca, responde 403. O front só esconde o formulário em Minha conta.
- É `isOwner`, então vê o sistema inteiro e não pode ser excluído. Todos os convidados compartilham os mesmos dados.

## Onde as coisas vivem

- `src/shared/tenant/` — `TenantConnectionRegistryService`, `TenantContextService`, `TenantConnectionModule` (infra de roteamento)
- `src/modules/auth/` — login/refresh/logout, guards, decorators, papel/permissão/usuário/refresh-token, seed, provisionamento, gestão de usuário e papel por tenant
- `src/modules/tenant/` — registro fino do tenant (schema, ativo) — não confundir com a `Loja` de negócio, que continua em `src/modules/loja/` sem mudanças
