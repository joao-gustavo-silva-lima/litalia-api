import { Injectable } from '@nestjs/common';
import { and } from '@prisma/orm-family-sql/orm-client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { UserEmailAlreadyExistsError } from './errors/user-email-already-exists.error.js';

@Injectable()
export class UsersRepository {
  constructor(readonly prismaService: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    try {
      return await this.prismaService.db.orm.public.User.create(createUserDto);
    } catch (error) {
      if (this.prismaService.isUniqueViolation(error, 'email')) {
        throw new UserEmailAlreadyExistsError(createUserDto.email);
      }

      throw error;
    }
  }

  findAll() {
    return this.prismaService.db.orm.public.User.all();
  }

  findOne(id: string) {
    return this.prismaService.db.orm.public.User.whereUnique({ id }).first();
  }

  findOneByEmail(email: string, exceptId?: string) {
    return this.prismaService.db.orm.public.User.where((u) =>
      and(u.email.eq(email), ...(exceptId ? [u.id.neq(exceptId)] : [])),
    ).first();
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      return await this.prismaService.db.orm.public.User.whereUnique({
        id,
      }).update(updateUserDto);
    } catch (error) {
      if (
        updateUserDto.email !== undefined &&
        this.prismaService.isUniqueViolation(error, 'email')
      ) {
        throw new UserEmailAlreadyExistsError(updateUserDto.email);
      }

      throw error;
    }
  }

  remove(id: string) {
    return this.prismaService.db.orm.public.User.whereUnique({ id }).delete();
  }
}
