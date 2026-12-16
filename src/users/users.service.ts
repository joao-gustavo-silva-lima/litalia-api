import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { UserEmailAlreadyExistsError } from './errors/user-email-already-exists.error.js';
import { UserNotFoundError } from './errors/user-not-found.error.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto) {
    await this.catchExistentEmail(createUserDto.email);

    return await this.usersRepository.create(createUserDto);
  }

  findAll() {
    return this.usersRepository.findAll();
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne(id);

    if (user === null) {
      throw new UserNotFoundError(id);
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    await this.findOne(id);

    if (updateUserDto.email !== undefined) {
      await this.catchExistentEmail(updateUserDto.email, id);
    }

    return this.usersRepository.update(id, updateUserDto);
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.usersRepository.remove(id);
  }

  private async catchExistentEmail(email: string, exceptId?: string) {
    const existentEmail = await this.usersRepository.findOneByEmail(
      email,
      exceptId,
    );

    if (existentEmail) {
      throw new UserEmailAlreadyExistsError(email);
    }
  }
}
