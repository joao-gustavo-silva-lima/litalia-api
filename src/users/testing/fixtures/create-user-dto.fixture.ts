import { CreateUserDto } from '../../dtos/create-user.dto.js';
import { userDtoFixture } from './user-dto.fixture.js';

const { name, email } = userDtoFixture;

export const createUserDtoFixture: CreateUserDto = {
  name,
  email,
};
