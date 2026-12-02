import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService) {
    const connectionString = config.get<string>('DATABASE_URL')?.trim();
    if (!connectionString) throw new Error('DATABASE_URL must be set');

    const databaseUrl = new URL(connectionString);
    const schema = databaseUrl.searchParams.get('schema');
    const ca = config.get<string>('DATABASE_CA_CERT')?.trim();
    if (ca) {
      // O driver pg lê as opções TLS da URL antes da configuração explícita.
      for (const option of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) {
        databaseUrl.searchParams.delete(option);
      }
    }
    super({
      adapter: new PrismaPg(
        {
          connectionString: ca ? databaseUrl.toString() : connectionString,
          ssl: ca ? { ca, rejectUnauthorized: true } : undefined,
        },
        { schema: schema ?? undefined },
      ),
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
