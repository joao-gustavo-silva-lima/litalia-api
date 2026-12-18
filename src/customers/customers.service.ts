import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateCustomerDto } from './dtos/create-customer.dto.js';
import { UpdateCustomerDto } from './dtos/update-customer.dto.js';
import { CustomerNotFoundError } from './errors/customer-not-found.error.js';
import { CustomersRepository } from './customers.repository.js';

@Injectable()
export class CustomersService {
  constructor(
    readonly customersRepository: CustomersRepository,
    readonly usersService: UsersService,
  ) {}

  async create(createCustomerDto: CreateCustomerDto) {
    const user = await this.usersService.create(createCustomerDto);

    try {
      const customer = await this.customersRepository.create(user.id);

      return { ...customer, user };
    } catch (error) {
      try {
        await this.usersService.remove(user.id);
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          'Customer creation failed and its user could not be rolled back.',
        );
      }

      throw error;
    }
  }

  findAll() {
    return this.customersRepository.findAll();
  }

  async findOne(id: string) {
    const customer = await this.customersRepository.findOne(id);

    if (customer === null) {
      throw new CustomerNotFoundError(id);
    }

    return customer;
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto) {
    const customer = await this.findOne(id);
    const user = await this.usersService.update(
      customer.userId,
      updateCustomerDto,
    );

    return { ...customer, user };
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.customersRepository.remove(id);
  }
}
