import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import type { AppEnv } from '../config/env.validation.js';

// PrismaClient ko ek Nest "provider" bana diya, taaki koi bhi service
// constructor mein PrismaService maang le (Dependency Injection).
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService<AppEnv, true>) {
    super({
      adapter: new PrismaPg({
        connectionString: config.get('DATABASE_URL', { infer: true }),
      }),
    });
  }

  // App start: DB se connect. DB band hai to yahin pata chal jaayega.
  async onModuleInit() {
    await this.$connect();
  }

  // App band (Ctrl+C / container stop): connections saaf band karo.
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
