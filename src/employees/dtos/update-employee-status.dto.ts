import { PickType } from '@nestjs/mapped-types';
import { EmployeeDto } from './employee.dto.js';

export class UpdateEmployeeStatusDto extends PickType(EmployeeDto, [
  'status',
]) {}
