import { PickType } from '@nestjs/mapped-types';
import { EmployeeDto } from './employee.dto.js';

export class UpdateEmployeePositionDto extends PickType(EmployeeDto, [
  'position',
]) {}
