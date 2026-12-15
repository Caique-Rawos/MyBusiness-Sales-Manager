<h1 align="center">MyBusiness Sales Manager</h1>

<p align="center">
  Sistema de gestão comercial multi-loja: vendas, estoque, financeiro, clientes e controle de ponto,<br>
  com previsão de vendas por machine learning.
</p>

<p align="center">
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="Redis" src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white">
  <img alt="gRPC" src="https://img.shields.io/badge/gRPC-244c5a?style=flat-square&logo=grpc&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white">
</p>

---

## 📖 Sobre o projeto

O **MyBusiness Sales Manager** nasceu como Projeto Integrador na **UNIVESP** e evoluiu para uma plataforma SaaS de gestão para pequenos negócios. Cada loja cadastrada funciona como um *tenant* isolado, com seus próprios dados, usuários e permissões, e o dono gerencia tudo pelo navegador: do cadastro de produtos e regras fiscais à emissão do cupom, ao fluxo de caixa e ao registro de ponto dos funcionários.

Esta branch contém a **versão 3.0**, reescrita do zero com arquitetura hexagonal, multi-tenancy e um serviço de previsão de vendas em Python. A primeira versão (PHP + jQuery) está preservada na branch [`v1-legacy`](https://github.com/Caique-Rawos/MyBusiness-Sales-Manager/tree/v1-legacy).

## ✨ Funcionalidades

| Área | O que faz |
|---|---|
| **Vendas** | Registro de vendas e itens, cálculo assíncrono de totais, emissão de cupom fiscal com QR Code e relatórios por período e por cliente |
| **Previsão de vendas** | Projeção dos próximos 3 meses com [Prophet](https://facebook.github.io/prophet/), servida via gRPC e exibida no dashboard |
| **Produtos e estoque** | Produtos, categorias, regras fiscais (NCM, ICMS, PIS, COFINS, IPI) e movimentações de entrada, saída e estorno |
| **Financeiro** | Contas a pagar e a receber, formas e status de pagamento; vendas geram contas a receber automaticamente |
| **Clientes** | Cadastro de clientes e contagem de fluxo de pessoas na loja |
| **Controle de ponto** | Registro por crachá RFID e visualização em calendário semanal |
| **Usuários e permissões** | Papéis customizáveis com 54 permissões granulares (RBAC) e conta de dono com acesso total |
| **Multi-loja** | Cadastro self-service: cada nova loja ganha um schema PostgreSQL próprio, isolado das demais |
| **Integrações** | Chave de API por loja (`X-API-Key`) para dispositivos externos enviarem ponto, crachás e contagem de clientes |
| **Modo demonstração** | Login como convidado em uma loja de exemplo, sem cadastro |

## 🏗️ Arquitetura

```mermaid
flowchart LR
    U([Usuário]) --> W[Web-React<br/>React + Vite · Nginx]
    D([Dispositivos externos<br/>RFID · contador]) -- X-API-Key --> A
    W -- REST + JWT --> A[Api<br/>NestJS]
    A -- TypeORM --> P[(PostgreSQL<br/>catalog + tenant_N)]
    A -- BullMQ --> R[(Redis)]
    A -- gRPC --> PY[Api-python<br/>Prophet]
```

**Destaques técnicos**

- **Arquitetura hexagonal + DDD na API.** Cada módulo é dividido em `domain`, `application`, `infra` e `presentation`; o domínio não depende de NestJS nem de TypeORM.
- **Multi-tenancy por schema.** Dados de autenticação ficam no schema `catalog`; os dados de negócio de cada loja ficam em `tenant_N`. A conexão é escolhida por requisição a partir do JWT, e as migrations são separadas em duas trilhas (`catalog` e `tenant`).
- **Autenticação segura.** Access token JWT de curta duração e refresh token opaco em cookie `httpOnly`, rotacionado a cada uso e armazenado apenas como hash.
- **Processamento assíncrono.** Total de vendas, movimentação de estoque e contas a receber são tratados em filas BullMQ, preservando o contexto do tenant em cada job.
- **Frontend organizado por feature**, inspirado no [Bulletproof React](https://github.com/alan2207/bulletproof-react), com estado de servidor no TanStack Query e formulários validados com Zod.
- **Mais de 200 arquivos de teste** cobrindo API (Jest) e frontend (Vitest + Testing Library), além dos testes do serviço Python.

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, TanStack Query 5, React Hook Form, Zod, Axios, Recharts, Lucide |
| **Backend** | Node.js, NestJS 11, TypeScript, TypeORM, PostgreSQL, BullMQ + Redis, JWT, bcrypt, class-validator, Swagger/OpenAPI, nestjs-cls |
| **Previsão** | Python 3.12, gRPC, Prophet, pandas, NumPy |
| **Testes** | Jest, Supertest, Vitest, Testing Library, unittest |
| **Infraestrutura** | Docker, Nginx |

## 📁 Estrutura do repositório

```
.
├── Api/            # API REST em NestJS (arquitetura hexagonal)
│   └── src/
│       ├── modules/      # um módulo por domínio: venda, produto, estoque, auth...
│       ├── migrations/   # trilhas catalog/ e tenant/
│       └── shared/       # banco, roteamento de tenant, filas
├── Api-python/     # serviço gRPC de previsão de vendas
│   └── proto/            # contrato previsao.proto
└── Web-React/      # SPA em React + Vite
    └── src/
        ├── app/          # rotas, layout e providers
        ├── features/     # vendas, produtos, financeiro, controle-ponto...
        └── shared/       # cliente HTTP, componentes e utilitários
```

## 🚀 Como executar

### Pré-requisitos

- Node.js 22+
- PostgreSQL
- Redis
- Docker (para o serviço de previsão)

### 1. Serviço de previsão

```bash
cd Api-python
docker build -t mybusiness-previsao .
docker run --rm -p 50051:50051 mybusiness-previsao
```

É usado pelo gráfico de vendas do dashboard. O serviço não tem TLS nem autenticação: em produção, exponha-o apenas na rede interna.

### 2. API

```bash
cd Api
cp .env.example .env      # ajuste banco, Redis, JWT_SECRET e CORS_ORIGIN
npm install
npm run migration:run:catalog
npm run start:dev
```

A API sobe em `http://localhost:3000` e a documentação interativa (Swagger) fica em **`http://localhost:3000/api/docs`**. Os schemas das lojas são criados e migrados automaticamente no cadastro.

### 3. Frontend

```bash
cd Web-React
echo "VITE_API_URL=http://localhost:3000/" > .env.development.local
npm install
npm run dev
```

Acesse `http://localhost:5173`, crie uma loja ou entre como convidado.

### Variáveis de ambiente da API

| Variável | Descrição |
|---|---|
| `TYPEORM_HOST`, `TYPEORM_PORT`, `TYPEORM_USERNAME`, `TYPEORM_PASSWORD`, `TYPEORM_DATABASE` | Conexão com o PostgreSQL |
| `TYPEORM_CATALOG_SCHEMA` | Schema dos dados globais (padrão `catalog`) |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | Conexão com o Redis das filas |
| `JWT_SECRET`, `JWT_ACCESS_TTL` | Assinatura e validade do access token |
| `CORS_ORIGIN` | Origens permitidas, separadas por vírgula |
| `PREVISAO_GRPC_URL` | Endereço do serviço de previsão (ex.: `localhost:50051`) |

## 🧪 Testes

```bash
# API
cd Api && npm test            # unitários
cd Api && npm run test:e2e    # ponta a ponta

# Frontend
cd Web-React && npm test

# Serviço de previsão
docker run --rm mybusiness-previsao python -m unittest -v
```

## 🔌 Integração com dispositivos

Leitores de crachá RFID e contadores de clientes enviam dados diretamente à API com a chave da loja, gerada pelo dono no sistema:

```http
POST /controle-ponto
X-API-Key: mbk_...
```

A loja é identificada apenas pela chave, nunca pelo corpo da requisição. Os endpoints aceitos estão documentados no Swagger.

## 🗂️ Versões

| Versão | Onde está | Stack |
|---|---|---|
| **3.0** (atual) | `main` | NestJS · React · Python/gRPC · PostgreSQL multi-tenant |
| 1.0 | [`v1-legacy`](https://github.com/Caique-Rawos/MyBusiness-Sales-Manager/tree/v1-legacy) | PHP · jQuery · Bootstrap · NestJS |

## 👤 Autor

Desenvolvido por **Caique Ramos**, [@Caique-Rawos](https://github.com/Caique-Rawos).
