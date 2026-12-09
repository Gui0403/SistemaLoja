# SistemaLoja

Sistema web para gestão de loja, com autenticação, cadastro de produtos e categorias e dashboard de indicadores.

## Funcionalidades

- Login com sessão protegida por cookie `HttpOnly`
- Cadastro e listagem de produtos
- Organização por categorias
- Dashboard com estatísticas da loja

## Tecnologias

- **Frontend:** Next.js, React, TypeScript e Tailwind CSS
- **Backend:** NestJS e TypeScript
- **Banco de dados:** PostgreSQL com Prisma
- **Infraestrutura:** Docker Compose

## Estrutura

```text
frontend/   Interface web em Next.js
backend/    API em NestJS
```

## Como executar

Consulte as instruções específicas em `frontend/README.md` e `backend/README.md`. O frontend usa a porta `3001` e espera a API em `http://127.0.0.1:3000` por padrão; defina `API_URL` quando o backend estiver em outro endereço.

## Status

Projeto de aprendizado em desenvolvimento.
