import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersModule } from '../users/users.module.js';
import { EmployeesController } from './employees.controller.js';
import { EmployeesRepository } from './employees.repository.js';
import { EmployeesService } from './employees.service.js';

@Module({
  imports: [UsersModule],
  controllers: [EmployeesController],
  providers: [EmployeesService, EmployeesRepository, PrismaService],
})
export class EmployeesModule {}
