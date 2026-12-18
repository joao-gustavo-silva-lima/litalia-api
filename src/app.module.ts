import { Module } from '@nestjs/common';
import { ActivationModule } from './activation/activation.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { EmployeesModule } from './employees/employees.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { ResendModule } from './resend/resend.module.js';
import { UsersModule } from './users/users.module.js';
import { ResendService } from './resend/resend.service.js';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    ResendModule,
    ActivationModule,
    EmployeesModule,
    CustomersModule,
  ],
  controllers: [],
  providers: [PrismaService, ResendService],
})
export class AppModule {}
