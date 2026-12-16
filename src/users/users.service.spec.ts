import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { mockPrismaFactory } from '../prisma/testing/factories/mock-prisma.factory.js';
import { UserEmailAlreadyExistsError } from './errors/user-email-already-exists.error.js';
import { UserNotFoundError } from './errors/user-not-found.error.js';
import { createUserDtoFixture } from './testing/fixtures/create-user-dto.fixture.js';
import { userDtoFixture } from './testing/fixtures/user-dto.fixture.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

let service: UsersService;
const { mock, shortHandMock } = mockPrismaFactory('User', [
  'all',
  'first',
  'where',
  'create',
  'whereUnique',
  'update',
  'delete',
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

describe('findAll', () => {
  it('should return all users', async () => {
    const users = [userDtoFixture];
    shortHandMock.all.mockResolvedValueOnce(users);

    const result = await service.findAll();

    expect(result).toBe(users);
    expect(shortHandMock.all).toHaveBeenCalled();
  });
});

describe('findOne', () => {
  it('should return the user with the given ID', async () => {
    const id = 'user-id';
    shortHandMock.first.mockResolvedValueOnce(userDtoFixture);

    const result = await service.findOne(id);

    expect(result).toBe(userDtoFixture);
    expect(shortHandMock.whereUnique).toHaveBeenCalledExactlyOnceWith({ id });
    expect(shortHandMock.first).toHaveBeenCalled();
  });

  it('should throw UserNotFoundError when user does not exist', async () => {
    const id = 'user-id';
    shortHandMock.first.mockResolvedValueOnce(null);

    await expect(() => service.findOne(id)).rejects.toThrow(UserNotFoundError);

    expect(shortHandMock.whereUnique).toHaveBeenCalledExactlyOnceWith({ id });
    expect(shortHandMock.first).toHaveBeenCalled();
  });
});

describe('update', () => {
  it('should return the updated user and delegate the update DTO to the repository', async () => {
    const id = 'user-id';
    const updateUserDto = {
      name: 'Updated Testing User',
    };
    shortHandMock.first.mockResolvedValueOnce(userDtoFixture);
    shortHandMock.update.mockResolvedValueOnce(userDtoFixture);

    const result = await service.update(id, updateUserDto);

    expect(result).toBe(userDtoFixture);
    expect(shortHandMock.update).toHaveBeenCalledExactlyOnceWith(updateUserDto);
    expect(shortHandMock.whereUnique).toHaveBeenCalledTimes(2);
    expect(shortHandMock.whereUnique).toHaveBeenNthCalledWith(1, { id });
    expect(shortHandMock.whereUnique).toHaveBeenNthCalledWith(2, { id });
  });

  it('should throw UserNotFoundError and interrupt the update when user does not exist', async () => {
    const id = 'user-id';
    shortHandMock.first.mockResolvedValueOnce(null);

    await expect(() =>
      service.update(id, { name: 'Updated Testing User' }),
    ).rejects.toThrow(UserNotFoundError);

    expect(shortHandMock.update).not.toHaveBeenCalled();
  });

  it('should throw UserEmailAlreadyExistsError and interrupt the update when email already exists', async () => {
    const id = 'user-id';
    shortHandMock.first
      .mockResolvedValueOnce(userDtoFixture)
      .mockResolvedValueOnce(userDtoFixture);

    await expect(() =>
      service.update(id, { email: 'existing@email.com' }),
    ).rejects.toThrow(UserEmailAlreadyExistsError);

    expect(shortHandMock.update).not.toHaveBeenCalled();
  });

  it('should allow keeping the current email when updating a user', async () => {
    const id = 'user-id';
    const updateUserDto = { email: userDtoFixture.email };
    shortHandMock.first
      .mockResolvedValueOnce(userDtoFixture)
      .mockResolvedValueOnce(null);
    shortHandMock.update.mockResolvedValueOnce(userDtoFixture);

    const result = await service.update(id, updateUserDto);

    expect(result).toBe(userDtoFixture);
    expect(shortHandMock.update).toHaveBeenCalledExactlyOnceWith(
      updateUserDto,
    );
  });
});

describe('remove', () => {
  it('should return the removed user and delegate the removal to the repository', async () => {
    const id = 'user-id';
    shortHandMock.first.mockResolvedValueOnce(userDtoFixture);
    shortHandMock.delete.mockResolvedValueOnce(userDtoFixture);

    const result = await service.remove(id);

    expect(result).toBe(userDtoFixture);
    expect(shortHandMock.delete).toHaveBeenCalledExactlyOnceWith();
    expect(shortHandMock.whereUnique).toHaveBeenCalledTimes(2);
    expect(shortHandMock.whereUnique).toHaveBeenNthCalledWith(1, { id });
    expect(shortHandMock.whereUnique).toHaveBeenNthCalledWith(2, { id });
  });

  it('should throw UserNotFoundError and interrupt the removal when user does not exist', async () => {
    shortHandMock.first.mockResolvedValueOnce(null);

    await expect(() => service.remove('user-id')).rejects.toThrow(
      UserNotFoundError,
    );

    expect(shortHandMock.delete).not.toHaveBeenCalled();
  });
});
