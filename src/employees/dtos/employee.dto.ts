import { IsDate, IsEnum, IsUUID } from 'class-validator';
import { UserDto } from '../../users/dtos/user.dto.js';

export enum EmployeePosition {
  MANAGER = 'MANAGER',
  HR = 'HR',
  CHEF = 'CHEF',
  KITCHEN = 'KITCHEN',
  WAITER = 'WAITER',
  DELIVERY_PERSON = 'DELIVERY_PERSON',
}

export enum EmploymentStatus {
  ACTIVE = 'ACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  TERMINATED = 'TERMINATED',
}

export class EmployeeDto {
  @IsUUID()
  id: string;

  @IsUUID()
  userId: string;

  @IsEnum(EmploymentStatus)
  status: EmploymentStatus;

  @IsEnum(EmployeePosition)
  position: EmployeePosition;

  @IsDate()
  hireDate: Date;

  @IsDate()
  createdAt: Date;

  @IsDate()
  updatedAt: Date;

  user: UserDto;
}
