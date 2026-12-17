import { IsUrl, MaxLength } from 'class-validator';

// DTO = Data Transfer Object: request body ka "shape" aur rules.
// ValidationPipe controller tak pahunchne se pehle hi ise check kar leta hai.
export class CreateLinkDto {
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'url must be a valid http(s) URL' },
  ) // "javascript:alert(1)" jaise URL yahin reject
  @MaxLength(2048)
  url: string;
}
