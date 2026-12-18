import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { ActivationModule } from './activation/activation.module.js';
import { EmployeesModule } from './employees/employees.module.js';
import { CustomersModule } from './customers/customers.module.js';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    ActivationModule,
    EmployeesModule,
    CustomersModule,
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
