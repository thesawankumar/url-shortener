import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import type { AppEnv } from '../../config/env.validation.js';
import { generateCode } from './utils/generate-code.js';

const MAX_ATTEMPTS = 5;

export interface ShortLink {
  code: string;
  shortUrl: string;
  targetUrl: string;
}

// "Chef": saara business logic yahan. Controller ko DB ka kuch pata nahi.
@Injectable()
export class LinksService {
  private readonly baseUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<AppEnv, true>,
  ) {
    this.baseUrl = config.get('BASE_URL', { infer: true });
  }

  async shorten(targetUrl: string): Promise<ShortLink> {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const code = generateCode();
      try {
        // Pehle "check karo phir insert karo" nahi kiya: do requests ek saath
        // same code check kar sakti hain (race condition). Seedha insert karo,
        // UNIQUE constraint duplicate ko DB level pe rok dega.
        await this.prisma.link.create({ data: { code, targetUrl } });
        return { code, shortUrl: `${this.baseUrl}/${code}`, targetUrl };
      } catch (error) {
        if (isUniqueViolation(error)) continue; // collision: naya code try karo
        throw error;
      }
    }
    throw new Error(`Could not generate a unique code in ${MAX_ATTEMPTS} attempts`);
  }

  // Ek hi query mein: link dhoondo + clicks badhao + targetUrl lautao.
  async resolve(code: string): Promise<string> {
    try {
      const link = await this.prisma.link.update({
        where: { code },
        data: { clicks: { increment: 1 } },
        select: { targetUrl: true },
      });
      return link.targetUrl;
    } catch (error) {
      if (isNotFound(error)) throw new NotFoundException('Short link not found');
      throw error;
    }
  }
}

// Prisma error codes: P2002 = unique constraint fail, P2025 = record nahi mila
function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

function isNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}
