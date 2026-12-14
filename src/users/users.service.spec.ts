import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { mockPrismaFactory } from '../prisma/testing/factories/mock-prisma.factory.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';
import { userDtoFixture } from './testing/fixtures/user-dto.fixture.js';
import { createUserDtoFixture } from './testing/fixtures/create-user-dto.fixture.js';
import { UserEmailAlreadyExistsError } from './errors/user-email-already-exists.error.js';

let service: UsersService;
const { mock, shortHandMock } = mockPrismaFactory('User', [
  'first',
  'create',
  'whereUnique',
]);

beforeEach(async () => {
  vi.clearAllMocks();

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      UsersService,
      UsersRepository,
      {
        provide: PrismaService,
        useValue: mock,
      },
    ],
  }).compile();

  service = module.get<UsersService>(UsersService);
});

describe('create', () => {
  it('should return user output when delegates valid user creation DTO as input to prisma', async () => {
    shortHandMock.first.mockResolvedValueOnce(null);
    shortHandMock.create.mockResolvedValueOnce(userDtoFixture);

    const result = await service.create(createUserDtoFixture);

    expect(result).toBe(userDtoFixture);
    expect(shortHandMock.create).toHaveBeenCalledExactlyOnceWith(
      createUserDtoFixture,
    );
  });

  it('should throw UserEmailAlreadyExistsError and interrupt user creation when attempt to create an user with duplicate email', async () => {
    shortHandMock.first.mockResolvedValueOnce(userDtoFixture);

    await expect(() => service.create(createUserDtoFixture)).rejects.toThrow(
      UserEmailAlreadyExistsError,
    );

    expect(shortHandMock.create).not.toHaveBeenCalled();
  });
});
