import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.validation.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { LinksModule } from './modules/links/links.module.js';

// Root module: sirf baaki modules ko jodta hai, khud koi logic nahi.
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    DatabaseModule,
    HealthModule,
    // LinksModule LAST: iska GET /:code "catch-all" jaisa hai,
    // isliye baaki routes (jaise /api/health) pehle register hone chahiye.
    LinksModule,
  ],
})
export class AppModule {}
