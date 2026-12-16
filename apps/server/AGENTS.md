# Minitrucks - server

Website de miniaturas de caminhões que exibem modelos detalhados para visitação. O sistema conta com um painel administrativo para cadastro de miniaturas, fotos e descrição. Conta com sistema de autenticação para o painel administrativo. O front-end é feito em Next.js e o back-end em Nest.js.

## Estrutura

- Monorepo com pnpm: `apps/server` (API), `apps/web` (Front-end)
- Gerenciador de pacotes: **pnpm** (não usar npm/yarn)

## Arquitetura

- Modular: cada módulo deve ter seu próprio diretório com arquivos de rotas, controladores, serviços e testes
  Exemplo:
  src/modules/miniatures/
  ___miniatures.module.ts
  ___miniatures.controller.ts
  ___miniatures.service.ts
  ___dto/
  ___miniatures.service.spec.ts
- Atomica: componentes devem ser pequenos, reutilizáveis e isolados

## Comandos

- Instalar: `pnpm install`
- Migrations (em `apps/server`): `pnpm run db:migrate`

## Banco de dados

- PostgreSQL no Supabase, acesso via **Prisma 7**
- Config do CLI: `prisma7.config.ts`, que lê `DIRECT_URL` (session pooler, porta 5432)
- A aplicação usa `DATABASE_URL` (transaction pooler, porta 6543)
- NUNCA apontar migrations para a porta 6543: o comando trava
- Não rodar `migrate reset` nem `db push` sem eu pedir

## Convenções de modelagem (Prisma)

- IDs: `String @id @default(uuid()) @db.Uuid`
- Datas: `DateTime @db.Timestamptz(6)`, com `createdAt` e `updatedAt`
- Tabelas em snake_case plural via `@@map("categories")`; colunas compostas via `@map`
- Nomes de models e campos em inglês, de forma consistente
- Enums para valores ligados à lógica do código (role, status); tabela para conteúdo (categoria)

## Regras de domínio

- `slug`: gerado uma vez na criação, único, e congelado depois de PUBLICADO
- Mídia (fotos/vídeos): só URL + `storage_key` no banco, arquivos ficam no bucket
- Fotos do veículo real usam o flag `veiculo_real` na tabela de mídia

## Segurança

- Nunca commitar `.env` nem colar senhas/URLs de conexão em arquivos versionados
- Variáveis de banco nunca com prefixo `NEXT_PUBLIC_`
- Nunca usar type `any`, use unknown e faça narrowing

## Estilo

- TypeScript estrito; validação com Zod
- Auth via JWT, com refresh token e cookies HttpOnly
- Mudanças pequenas e pontuais: não reescrever arquivos inteiros sem necessidade
