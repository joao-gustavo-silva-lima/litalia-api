import { CreateCustomerDto } from '../../dtos/create-customer.dto.js';
import { userDtoFixture } from '../../../users/testing/fixtures/user-dto.fixture.js';

export const createCustomerDtoFixture: CreateCustomerDto = {
  name: userDtoFixture.name,
  email: userDtoFixture.email,
};
