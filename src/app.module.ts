import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { ActivationModule } from './activation/activation.module.js';

@Module({
  imports: [PrismaModule, UsersModule, ActivationModule],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
