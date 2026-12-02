<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

Execute os comandos do npm a partir de `backend/` com Node.js 24, a mesma versão usada na imagem Docker.

```bash
npm ci
npm run prisma:generate
```

Configure `DATABASE_URL` com a URL PostgreSQL usada pela API. Para isolar o acesso do Prisma CLI, defina também `DIRECT_URL` com a conexão direta ao mesmo banco. O CLI usa `DATABASE_URL` quando `DIRECT_URL` está vazia ou ausente. As duas variáveis podem ser definidas no ambiente ou em `backend/.env`.

Para aplicar as migrações existentes ao banco configurado, execute `npx prisma migrate deploy`. A geração do cliente e o build independem do banco. Após alterar o schema, execute `npm run prisma:generate` antes de rodar o Nest em modo de desenvolvimento ou executar os testes. `npm run build` gera o cliente automaticamente.

Com Docker Compose, execute os comandos abaixo a partir da raiz do repositório. Aguarde o PostgreSQL iniciar antes de aplicar as migrações e configure `JWT_SECRET` antes de iniciar o app.

```bash
docker compose up -d db
docker compose build app
docker compose run --rm app npx prisma migrate deploy
docker compose up -d app
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run build
$ npm run start:prod
```

## Autenticação

Configure `JWT_SECRET` no ambiente do backend ou no arquivo `backend/.env` antes de iniciar a aplicação. Use um segredo aleatório de alta entropia e mantenha o mesmo valor entre as instâncias da API. O backend interrompe a inicialização se o segredo estiver ausente ou vazio. Com Docker Compose, defina `JWT_SECRET` no ambiente do Compose ou no arquivo `.env` da raiz do repositório.

- `GET /` serve como verificação pública de disponibilidade.
- `POST /auth/signin` recebe `{ "email": "...", "password": "..." }` e retorna HTTP 200 com `{ "acesssToken": "...", "expiresIn": 3600 }`.
- Envie `Authorization: Bearer <acesssToken>` nas rotas protegidas. `GET /auth/me` retorna `{ "id": "...", "name": "...", "email": "..." }`.
- `POST /auth/signup` retorna HTTP 403 por padrão. Para provisionar uma conta em ambiente controlado, execute temporariamente com `ENABLE_SIGNUP=true` e envie `{ "name": "...", "email": "...", "password": "..." }`. Remova a variável ou defina `ENABLE_SIGNUP=false` antes de expor a API.
- Cada conta tem acesso às operações da loja e pode consultar ou alterar apenas seu próprio cadastro em `/users`. A API atribui novas vendas à conta autenticada.

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
