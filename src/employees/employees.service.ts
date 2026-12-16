import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateEmployeeDto } from './dtos/create-employee.dto.js';
import { UpdateEmployeeDto } from './dtos/update-employee.dto.js';
import { EmployeeNotFoundError } from './errors/employee-not-found.error.js';
import { EmployeesRepository } from './employees.repository.js';

@Injectable()
export class EmployeesService {
  constructor(
    readonly employeesRepository: EmployeesRepository,
    readonly usersService: UsersService,
  ) {}

  async create(createEmployeeDto: CreateEmployeeDto) {
    const user = await this.usersService.create({
      name: createEmployeeDto.name,
      email: createEmployeeDto.email,
    });

    try {
      const employee = await this.employeesRepository.create(
        user.id,
        createEmployeeDto.position,
      );

      return { ...employee, user };
    } catch (error) {
      try {
        await this.usersService.remove(user.id);
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          'Employee creation failed and its user could not be rolled back.',
        );
      }

      throw error;
    }
  }

  async findAll() {
    return this.employeesRepository.findAll();
  }

  async findOne(id: string) {
    const employee = await this.employeesRepository.findOne(id);

    if (employee === null) {
      throw new EmployeeNotFoundError(id);
    }

    return employee;
  }

  async update(id: string, updateEmployeeDto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);

    const user = await this.usersService.update(
      employee.userId,
      updateEmployeeDto,
    );

    return { ...employee, user };
  }

  async remove(id: string) {
    const removedEmployee = await this.employeesRepository.remove(id);

    if (removedEmployee === null) {
      throw new EmployeeNotFoundError(id);
    }

    return removedEmployee;
  }
}
