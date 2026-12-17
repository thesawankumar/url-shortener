import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '../../generated/prisma/client.js';
import type { PrismaService } from '../../database/prisma.service.js';
import { LinksService } from './links.service.js';

// Asli DB nahi: ek nakli (mock) prisma. Yahi Dependency Injection ka fayda hai.
function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('mock', {
    code,
    clientVersion: 'test',
  });
}

function setup() {
  const prisma = { link: { create: vi.fn(), update: vi.fn() } };
  const config = { get: () => 'http://sho.rt' } as unknown as ConfigService;
  const service = new LinksService(prisma as unknown as PrismaService, config);
  return { prisma, service };
}

describe('LinksService', () => {
  it('shorten() saves the link and returns the short URL', async () => {
    const { prisma, service } = setup();
    prisma.link.create.mockResolvedValue({});

    const result = await service.shorten('https://example.com/a');

    expect(result.shortUrl).toBe(`http://sho.rt/${result.code}`);
    expect(prisma.link.create).toHaveBeenCalledWith({
      data: { code: result.code, targetUrl: 'https://example.com/a' },
    });
  });

  it('shorten() retries with a new code on a collision', async () => {
    const { prisma, service } = setup();
    prisma.link.create
      .mockRejectedValueOnce(prismaError('P2002'))
      .mockResolvedValueOnce({});

    await service.shorten('https://example.com');

    expect(prisma.link.create).toHaveBeenCalledTimes(2);
    const [first] = prisma.link.create.mock.calls[0];
    const [second] = prisma.link.create.mock.calls[1];
    expect(first.data.code).not.toBe(second.data.code);
  });

  it('shorten() gives up after 5 collisions', async () => {
    const { prisma, service } = setup();
    prisma.link.create.mockRejectedValue(prismaError('P2002'));

    await expect(service.shorten('https://example.com')).rejects.toThrow(
      /unique code/,
    );
    expect(prisma.link.create).toHaveBeenCalledTimes(5);
  });

  it('resolve() returns the target URL and counts the click', async () => {
    const { prisma, service } = setup();
    prisma.link.update.mockResolvedValue({ targetUrl: 'https://example.com' });

    await expect(service.resolve('abcdefg')).resolves.toBe('https://example.com');
    expect(prisma.link.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { clicks: { increment: 1 } } }),
    );
  });

  it('resolve() throws 404 for an unknown code', async () => {
    const { prisma, service } = setup();
    prisma.link.update.mockRejectedValue(prismaError('P2025'));

    await expect(service.resolve('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
