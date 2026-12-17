import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma.service.js';

// E2E: poora app + asli Postgres (Docker wala). Shorten -> redirect -> click count.
describe('Links (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health reports the DB as up', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok', db: 'up' });
  });

  it('shortens a URL, redirects with 302 and counts clicks', async () => {
    const target = 'https://example.com/some/long/path?x=1';

    const created = await request(app.getHttpServer())
      .post('/api/shorten')
      .send({ url: target })
      .expect(201);
    const { code } = created.body as { code: string };

    await request(app.getHttpServer())
      .get(`/${code}`)
      .expect(302)
      .expect('Location', target);

    const link = await prisma.link.findUniqueOrThrow({ where: { code } });
    expect(link.clicks).toBe(1n);

    await prisma.link.delete({ where: { code } }); // test ka kachra saaf
  });

  it('rejects non-http URLs with 400', () => {
    return request(app.getHttpServer())
      .post('/api/shorten')
      .send({ url: 'javascript:alert(1)' })
      .expect(400);
  });

  it('rejects unknown fields with 400', () => {
    return request(app.getHttpServer())
      .post('/api/shorten')
      .send({ url: 'https://example.com', admin: true })
      .expect(400);
  });

  it('returns 404 for an unknown or malformed code', async () => {
    await request(app.getHttpServer()).get('/zzzzzzz').expect(404);
    await request(app.getHttpServer()).get('/favicon.ico').expect(404);
  });
});
