# Frontend da SistemaLoja

Com Node.js compatível com Next.js 16, instale as dependências e inicie o frontend pela pasta `frontend`.

```bash
npm ci
npm run dev
```

Abra http://localhost:3001 e entre com uma conta existente do backend. A sessão usa um cookie do próprio frontend, com `HttpOnly`, `SameSite=Lax` e `Secure` em produção. Para desenvolvimento por HTTP, use `npm run dev`. Use HTTPS nos ambientes de produção.

Defina `API_URL` no ambiente do servidor Next.js quando o backend estiver em outro endereço. O padrão é `http://127.0.0.1:3000`. Com o Docker Compose atual, execute o frontend no host e use a porta 3000 publicada pelo serviço `app`. Se o frontend estiver na mesma rede do Compose, use `http://app:3000`.

Se um proxy reverso alterar o host ou protocolo visto pelo Next.js, configure `APP_ORIGIN` com a origem pública exata (exemplo: `https://loja.example.com`). O servidor valida a origem dos POSTs de login, logout e cadastro de produtos.

O frontend encaminha operações autenticadas para `GET /auth/me`, `GET /products`, `POST /products`, `GET /categories` e `GET /dashboard/stats`. É preciso ter pelo menos uma categoria para cadastrar um produto. O dashboard informa quando falta custo histórico para o lucro ou base para comparar com o mês anterior.

```bash
npm run lint
npm run build
npm start
```