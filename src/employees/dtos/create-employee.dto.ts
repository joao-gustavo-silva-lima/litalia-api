import { PickType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { EmployeeDto } from './employee.dto.js';

export enum EmployeePosition {
  MANAGER = 'MANAGER',
  HR = 'HR',
  CHEF = 'CHEF',
  KITCHEN = 'KITCHEN',
  WAITER = 'WAITER',
  DELIVERY_PERSON = 'DELIVERY_PERSON',
}

export class CreateEmployeeDto extends PickType(EmployeeDto, ['position']) {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail()
  @MaxLength(254)
  email: string;
}
