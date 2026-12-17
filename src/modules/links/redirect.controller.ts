import {
  Controller,
  Get,
  HttpStatus,
  NotFoundException,
  Param,
  Redirect,
} from '@nestjs/common';
import { LinksService } from './links.service.js';
import { CODE_PATTERN } from './utils/generate-code.js';

// Alag controller kyunki ye route root pe hai (/aZ3k9x1), /api ke andar nahi.
@Controller()
export class RedirectController {
  constructor(private readonly linksService: LinksService) {}

  // GET /:code  ->  302 Found, Location: <original URL>
  @Get(':code')
  @Redirect(undefined, HttpStatus.FOUND) // 302: har click server se hoke jaaye
  async redirect(@Param('code') code: string) {
    // /favicon.ico jaise galat format ko DB tak jaane hi mat do
    if (!CODE_PATTERN.test(code)) throw new NotFoundException();

    const url = await this.linksService.resolve(code);
    return { url }; // @Redirect is object ka url Location header mein daal deta hai
  }
}
