import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CustomersRepository {
  constructor(readonly prismaService: PrismaService) {}

  create(userId: string) {
    return this.prismaService.db.orm.public.Customer.include('user').create({
      userId,
    });
  }

  findAll() {
    return this.prismaService.db.orm.public.Customer.include('user').all();
  }

  findOne(id: string) {
    return this.prismaService.db.orm.public.Customer.whereUnique({ id })
      .include('user')
      .first();
  }

  remove(id: string) {
    return this.prismaService.db.orm.public.Customer.whereUnique({
      id,
    }).delete();
  }
}
