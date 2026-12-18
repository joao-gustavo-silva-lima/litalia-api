import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { mockPrismaFactory } from '../prisma/testing/factories/mock-prisma.factory.js';
import { UsersRepository } from '../users/users.repository.js';
import { UsersService } from '../users/users.service.js';
import { CustomersRepository } from './customers.repository.js';
import { CustomersService } from './customers.service.js';
import { CustomerNotFoundError } from './errors/customer-not-found.error.js';
import { createCustomerDtoFixture } from './testing/fixtures/create-customer-dto.fixture.js';
import {
  customerDtoFixture,
  customerRecordFixture,
} from './testing/fixtures/customer-dto.fixture.js';

const { mock: userPrismaMock, shortHandMock: userMock } = mockPrismaFactory(
  'User',
  ['where', 'first', 'create', 'whereUnique', 'update', 'delete'],
);
const { mock: customerPrismaMock, shortHandMock: customerMock } =
  mockPrismaFactory('Customer', [
    'all',
    'create',
    'first',
    'whereUnique',
    'delete',
    'include',
  ]);
const prismaMock = {
  db: {
    orm: {
      public: {
        ...userPrismaMock.db.orm.public,
        ...customerPrismaMock.db.orm.public,
      },
    },
  },
  isUniqueViolation: vi.fn(),
};

let service: CustomersService;

beforeEach(async () => {
  vi.clearAllMocks();

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      CustomersService,
      CustomersRepository,
      UsersService,
      UsersRepository,
      {
        provide: PrismaService,
        useValue: prismaMock,
      },
    ],
  }).compile();

  service = module.get<CustomersService>(CustomersService);
});

describe('create', () => {
  it('creates a user and customer linked by userId', async () => {
    userMock.first.mockResolvedValueOnce(null);
    userMock.create.mockResolvedValueOnce(customerDtoFixture.user);
    customerMock.create.mockResolvedValueOnce(customerRecordFixture);

    const result = await service.create(createCustomerDtoFixture);

    expect(result).toStrictEqual(customerDtoFixture);
    expect(userMock.create).toHaveBeenCalledExactlyOnceWith(
      createCustomerDtoFixture,
    );
    expect(customerMock.include).toHaveBeenCalledExactlyOnceWith('user');
    expect(customerMock.create).toHaveBeenCalledExactlyOnceWith({
      userId: customerDtoFixture.userId,
    });
  });

  it('removes the created user if customer creation fails', async () => {
    const error = new Error('customer creation failed');
    userMock.first
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(customerDtoFixture.user);
    userMock.create.mockResolvedValueOnce(customerDtoFixture.user);
    userMock.delete.mockResolvedValueOnce(customerDtoFixture.user);
    customerMock.create.mockRejectedValueOnce(error);

    await expect(service.create(createCustomerDtoFixture)).rejects.toBe(error);

    expect(customerMock.create).toHaveBeenCalledExactlyOnceWith({
      userId: customerDtoFixture.userId,
    });
    expect(userMock.delete).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findAll', () => {
  it('returns all customers with their users loaded by the repository', async () => {
    customerMock.all.mockResolvedValueOnce([customerRecordFixture]);

    const result = await service.findAll();

    expect(result).toStrictEqual([customerRecordFixture]);
    expect(customerMock.include).toHaveBeenCalledExactlyOnceWith('user');
    expect(customerMock.all).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findOne', () => {
  it('returns the customer with its user loaded by the repository', async () => {
    customerMock.first.mockResolvedValueOnce(customerRecordFixture);

    const result = await service.findOne(customerDtoFixture.id);

    expect(result).toStrictEqual(customerRecordFixture);
    expect(customerMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: customerDtoFixture.id,
    });
    expect(customerMock.include).toHaveBeenCalledExactlyOnceWith('user');
  });

  it('throws CustomerNotFoundError when customer does not exist', async () => {
    customerMock.first.mockResolvedValueOnce(null);

    await expect(service.findOne(customerDtoFixture.id)).rejects.toThrow(
      CustomerNotFoundError,
    );
  });
});

describe('update', () => {
  it('updates the customer user details through UsersService', async () => {
    const updateCustomerDto = { name: 'Updated Customer' };
    const updatedUser = {
      ...customerDtoFixture.user,
      ...updateCustomerDto,
    };
    customerMock.first.mockResolvedValueOnce(customerRecordFixture);
    userMock.first.mockResolvedValueOnce(customerDtoFixture.user);
    userMock.update.mockResolvedValueOnce(updatedUser);

    const result = await service.update(
      customerDtoFixture.id,
      updateCustomerDto,
    );

    expect(result).toStrictEqual({
      ...customerRecordFixture,
      user: updatedUser,
    });
    expect(userMock.update).toHaveBeenCalledExactlyOnceWith(updateCustomerDto);
  });

  it('does not update the user when customer does not exist', async () => {
    customerMock.first.mockResolvedValueOnce(null);

    await expect(
      service.update(customerDtoFixture.id, {
        name: 'Updated Customer',
      }),
    ).rejects.toThrow(CustomerNotFoundError);

    expect(userMock.update).not.toHaveBeenCalled();
  });
});

describe('remove', () => {
  it('deletes only the customer and preserves the associated user', async () => {
    customerMock.first.mockResolvedValueOnce(customerRecordFixture);
    customerMock.delete.mockResolvedValueOnce(customerRecordFixture);

    const result = await service.remove(customerDtoFixture.id);

    expect(result).toBeUndefined();
    expect(customerMock.whereUnique).toHaveBeenLastCalledWith({
      id: customerDtoFixture.id,
    });
    expect(customerMock.delete).toHaveBeenCalledExactlyOnceWith();
    expect(userMock.delete).not.toHaveBeenCalled();
  });

  it('does not delete when customer does not exist', async () => {
    customerMock.first.mockResolvedValueOnce(null);

    await expect(service.remove(customerDtoFixture.id)).rejects.toThrow(
      CustomerNotFoundError,
    );

    expect(customerMock.delete).not.toHaveBeenCalled();
  });
});
