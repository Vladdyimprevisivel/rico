# RICO Store

E-commerce de eletrônicos construído com Next.js 14, Prisma ORM, Supabase PostgreSQL e NextAuth.

## Pré-requisitos

- Node.js 18+
- Conta no Supabase (https://supabase.com)
- Conta no GitHub

## Instalação

```bash
git clone https://github.com/Vladdyimprevisivel/rico.git
cd rico
npm install
```

## Configuração do .env

Crie um arquivo `.env` na raiz:

```
DATABASE_URL="postgresql://postgres:[senha]@db.[ref].supabase.co:5432/postgres"
NEXTAUTH_SECRET="rico-store-nextauth-secret-2024-seguro"
NEXTAUTH_URL="http://localhost:3000"
```

## Configurar o banco de dados

### Opção A — Prisma Migrate (recomendado)
```bash
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

### Opção B — SQL manual no Supabase
1. Acesse https://app.supabase.com → seu projeto → SQL Editor
2. Cole e execute o conteúdo de `prisma/migrations/20260429_init/migration.sql`
3. Execute o seed: `npx prisma db seed`

> **Nota:** Se receber erro P1001, acesse o painel Supabase e certifique-se que o projeto não está pausado (projetos grátis pausam após inatividade).

## Como rodar

```bash
npm run dev
```

Acesse http://localhost:3000

## Credenciais admin

- **Email:** admin@rico.com
- **Senha:** rico@2024

## Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Home da loja |
| `/products` | Catálogo de produtos |
| `/products/[slug]` | Página do produto |
| `/about` | Sobre nós |
| `/contact` | Formulário de contato |
| `/faq` | Perguntas frequentes |
| `/admin` | Dashboard administrativo |
| `/admin/products` | Gestão de produtos |
| `/admin/leads` | Gestão de leads/pedidos |

## Deploy na Vercel

1. Faça push do código para o GitHub
2. Acesse https://vercel.com e importe o repositório
3. Configure as variáveis de ambiente:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (URL do deploy)
4. Clique em Deploy

## Tech Stack

- **Frontend:** Next.js 14, TailwindCSS, Lucide Icons
- **Backend:** Next.js API Routes, NextAuth.js
- **Banco:** PostgreSQL via Supabase + Prisma ORM
- **Autenticação:** NextAuth com Credentials Provider
