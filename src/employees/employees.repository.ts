import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EmployeePosition } from './dtos/employee.dto.js';

@Injectable()
export class EmployeesRepository {
  constructor(readonly prismaService: PrismaService) {}

  create(userId: string, position: EmployeePosition) {
    return this.prismaService.db.orm.public.Employee.include('user').create({
      userId,
      position,
    });
  }

  findAll() {
    return this.prismaService.db.orm.public.Employee.include('user').all();
  }

  findOne(id: string) {
    return this.prismaService.db.orm.public.Employee.whereUnique({
      id,
    })
      .include('user')
      .first();
  }

  remove(id: string) {
    return this.prismaService.db.orm.public.Employee.whereUnique({
      id,
    })
      .include('user')
      .delete();
  }
}
