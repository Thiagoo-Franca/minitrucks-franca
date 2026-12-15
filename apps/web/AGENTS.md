# Minitrucks

Website de miniaturas de caminhões que exibem modelos detalhados para visitação. Sem e-commerce nesta fase.

## Estrutura

- Monorepo com pnpm: `apps/server` (API), `apps/web` (Front-end)
- Gerenciador de pacotes: **pnpm** (não usar npm/yarn)

## Comandos

- Instalar: `pnpm install`

## Segurança

- Nunca commitar `.env` nem colar senhas/URLs de conexão em arquivos versionados

## Estilo

- TypeScript estrito; validação com Zod
- Mudanças pequenas e pontuais: não reescrever arquivos inteiros sem necessidade
