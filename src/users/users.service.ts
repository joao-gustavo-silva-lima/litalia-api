import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { UserEmailAlreadyExistsError } from './errors/user-email-already-exists.error.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto) {
    await this.catchExistentEmail(createUserDto.email);

    return await this.usersRepository.create(createUserDto);
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: string) {
    return `This action returns a #${id} user`;
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }

  private async catchExistentEmail(email: string) {
    const existentEmail = await this.usersRepository.findOneByEmail(email);

    if (existentEmail) {
      throw new UserEmailAlreadyExistsError(email);
    }
  }
}
