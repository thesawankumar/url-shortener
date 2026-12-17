import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { AppEnv } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Har request body ko DTO ke rules se check karo.
  // whitelist: DTO mein jo field nahi hai wo hata do
  // forbidNonWhitelisted: extra field bheji to 400 error
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  // Ctrl+C ya "docker stop" pe onModuleDestroy chale (DB connection band ho)
  app.enableShutdownHooks();

  const config = app.get(ConfigService<AppEnv, true>);
  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
