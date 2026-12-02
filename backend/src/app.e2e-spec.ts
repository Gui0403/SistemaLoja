import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';

describe('HTTP responses', () => {
  let app: INestApplication;
  let storedUser: { password: string } & typeof user;
  let token: string;
  const user = { id: 'user-id', name: 'Test User', email: 'test@example.com' };
  const password = 'example-password';
  const config = new ConfigService({
    JWT_SECRET: 'test-only-secret',
    ENABLE_SIGNUP: 'false',
  });
  const createUser = jest.fn(({ data, select }) =>
    select?.email ? { name: data.name, email: data.email } : storedUser,
  );
  const updateUser = jest.fn(({ omit }) =>
    omit?.password ? user : storedUser,
  );
  const deleteUser = jest.fn(({ omit }) =>
    omit?.password ? user : storedUser,
  );
  const createSale = jest.fn(({ data }) => ({
    id: 'sale-id',
    usuarioId: data.usuarioId,
  }));
  const readSale = ({ include }) => ({
    id: 'sale-id',
    usuario: include.usuario.omit?.password ? user : storedUser,
  });

  beforeAll(async () => {
    storedUser = { ...user, password: await bcrypt.hash(password, 10) };
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ConfigService)
      .useValue(config)
      .overrideProvider(PrismaService)
      .useValue({
        user: {
          findUnique: jest.fn(({ where, select }) => {
            if (where.email === user.email) return storedUser;
            if (where.id === user.id) return select?.id ? user : storedUser;
            return null;
          }),
          create: createUser,
          update: updateUser,
          delete: deleteUser,
        },
        $transaction: (work: (tx: unknown) => unknown) =>
          work({
            venda: { create: createSale },
            fatura: { create: jest.fn() },
          }),
        venda: {
          findMany: jest.fn((args) => [readSale(args)]),
          findUnique: jest.fn(readSale),
        },
      })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves the public root route', () =>
    request(app.getHttpServer()).get('/').expect(200, 'Hello World'));

  it('disables signup unless explicitly enabled', async () => {
    const details = { name: 'New User', email: 'new@example.com', password };
    await request(app.getHttpServer())
      .post('/auth/signup')
      .send(details)
      .expect(403);
    expect(createUser).not.toHaveBeenCalled();

    config.set('ENABLE_SIGNUP', 'true');
    try {
      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(details)
        .expect(201, { name: details.name, email: details.email });
    } finally {
      config.set('ENABLE_SIGNUP', 'false');
    }
    const { data } = createUser.mock.calls[0][0];
    expect(data.password).not.toBe(password);
    await expect(bcrypt.compare(password, data.password)).resolves.toBe(true);
  });

  it('returns the same failure for unknown email and incorrect password', async () => {
    const unknown = await request(app.getHttpServer())
      .post('/auth/signin')
      .send({ email: 'unknown@example.com', password })
      .expect(401);
    const incorrect = await request(app.getHttpServer())
      .post('/auth/signin')
      .send({ email: user.email, password: 'incorrect-password' })
      .expect(401);
    expect(unknown.body).toEqual(incorrect.body);
  });

  it.each([
    '/auth/me',
    '/sales',
    '/users',
    '/customers',
    '/invoices',
    '/products',
    '/categories',
  ])('requires authentication for %s', (path) =>
    request(app.getHttpServer()).get(path).expect(401),
  );

  describe('with a signed-in account', () => {
    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: user.email, password })
        .expect(200);
      expect(response.body).toEqual({
        acesssToken: expect.any(String),
        expiresIn: 3600,
      });
      token = response.body.acesssToken;
    });

    it('issues an HS256 token valid for one hour and returns only current profile data', async () => {
      const decoded = app.get(JwtService).decode(token, { complete: true });
      expect(decoded.header.alg).toBe('HS256');
      expect(decoded.payload.sub).toBe(user.id);
      expect(decoded.payload.exp - decoded.payload.iat).toBe(3600);
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200, user);
    });

    it('rejects invalid tokens and tokens for deleted users', async () => {
      const jwt = app.get(JwtService);
      const invalidTokens = [
        'not-a-token',
        await jwt.signAsync({ sub: 'missing-user' }),
        await jwt.signAsync({ sub: user.id }, { expiresIn: -1 }),
        await jwt.signAsync({ sub: user.id }, { algorithm: 'HS384' }),
      ];
      for (const invalidToken of invalidTokens) {
        await request(app.getHttpServer())
          .get('/auth/me')
          .set('Authorization', `Bearer ${invalidToken}`)
          .expect(401);
      }
    });

    it('returns public user data on sales reads', async () => {
      await request(app.getHttpServer())
        .get('/sales')
        .set('Authorization', `Bearer ${token}`)
        .expect(200, [{ id: 'sale-id', usuario: user }]);
      await request(app.getHttpServer())
        .get('/sales/sale-id')
        .set('Authorization', `Bearer ${token}`)
        .expect(200, { id: 'sale-id', usuario: user });
    });

    it('uses the authenticated seller when a client sends another user ID', async () => {
      await request(app.getHttpServer())
        .post('/sales')
        .set('Authorization', `Bearer ${token}`)
        .send({ clienteId: 'customer-id', usuarioId: 'other-user', items: [] })
        .expect(201, { id: 'sale-id', usuarioId: user.id });
      expect(createSale).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ usuarioId: user.id }),
        }),
      );
    });

    it('allows account access only for the authenticated user', async () => {
      const server = request(app.getHttpServer());
      const auth = `Bearer ${token}`;
      await server.get('/users').set('Authorization', auth).expect(200, [user]);
      await server
        .get('/users/other-user')
        .set('Authorization', auth)
        .expect(403);
      await server
        .patch('/users/other-user')
        .set('Authorization', auth)
        .send({ name: user.name })
        .expect(403);
      await server
        .delete('/users/other-user')
        .set('Authorization', auth)
        .expect(403);
      expect(updateUser).not.toHaveBeenCalled();
      expect(deleteUser).not.toHaveBeenCalled();
    });

    it('hashes replacement passwords and omits them from account responses', async () => {
      const server = request(app.getHttpServer());
      const auth = `Bearer ${token}`;
      const replacement = 'replacement-password';
      await server
        .patch('/users/user-id')
        .set('Authorization', auth)
        .send({ password: replacement })
        .expect(200, user);
      const { data } = updateUser.mock.calls[0][0];
      expect(data.password).not.toBe(replacement);
      await expect(bcrypt.compare(replacement, data.password)).resolves.toBe(
        true,
      );
      await server
        .delete('/users/user-id')
        .set('Authorization', auth)
        .expect(200, user);
    });
  });
});
