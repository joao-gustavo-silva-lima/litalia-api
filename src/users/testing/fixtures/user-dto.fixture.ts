import { UserDto, UserStatus } from '../../dtos/user.dto.js';

export const userDtoFixture: UserDto = {
  id: expect.any(String),
  name: 'Testing User',
  email: 'test@email.com',
  passwordHash: null,
  status: expect.toBeOneOf(Object.values(UserStatus)),

  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  emailVerifiedAt: null,
};
