import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersModule } from '../users/users.module.js';
import { CustomersController } from './customers.controller.js';
import { CustomersRepository } from './customers.repository.js';
import { CustomersService } from './customers.service.js';

@Module({
  imports: [UsersModule],
  controllers: [CustomersController],
  providers: [CustomersService, CustomersRepository, PrismaService],
})
export class CustomersModule {}
