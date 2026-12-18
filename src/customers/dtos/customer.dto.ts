import { IsDate, IsUUID } from 'class-validator';
import { UserDto } from '../../users/dtos/user.dto.js';

export class CustomerDto {
  @IsUUID()
  id: string;

  @IsUUID()
  userId: string;

  @IsDate()
  createdAt: Date;

  @IsDate()
  updatedAt: Date;

  user: UserDto;
}
