import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// @Global: har module mein import kiye bina PrismaService mil jaaye.
// Pure app mein DB connection pool ek hi rahega.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
