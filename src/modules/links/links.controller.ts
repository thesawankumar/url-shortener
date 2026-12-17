import { Body, Controller, Post } from '@nestjs/common';
import { CreateLinkDto } from './dto/create-link.dto.js';
import { LinksService, type ShortLink } from './links.service.js';

// "Waiter": sirf request lena aur service ko dena.
@Controller('api')
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  // POST /api/shorten   body: { "url": "https://..." }   -> 201 Created
  @Post('shorten')
  shorten(@Body() dto: CreateLinkDto): Promise<ShortLink> {
    return this.linksService.shorten(dto.url);
  }
}
