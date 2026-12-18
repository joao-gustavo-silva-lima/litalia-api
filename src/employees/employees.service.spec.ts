import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { mockPrismaFactory } from '../prisma/testing/factories/mock-prisma.factory.js';
import { UsersRepository } from '../users/users.repository.js';
import { UsersService } from '../users/users.service.js';
import { EmployeeNotFoundError } from './errors/employee-not-found.error.js';
import { EmployeesRepository } from './employees.repository.js';
import { EmployeesService } from './employees.service.js';
import { createEmployeeDtoFixture } from './testing/fixture/create-employee-dto.fixture.js';
import { employeeDtoFixture } from './testing/fixture/employee-dto.fixture.js';

const { mock: userPrismaMock, shortHandMock: userMock } = mockPrismaFactory(
  'User',
  ['where', 'first', 'create', 'whereUnique', 'update', 'delete'],
);
const { mock: employeePrismaMock, shortHandMock: employeeMock } =
  mockPrismaFactory('Employee', [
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
        ...employeePrismaMock.db.orm.public,
      },
    },
  },
  isUniqueViolation: vi.fn(),
};

let service: EmployeesService;

beforeEach(async () => {
  vi.clearAllMocks();

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      EmployeesService,
      EmployeesRepository,
      UsersService,
      UsersRepository,
      {
        provide: PrismaService,
        useValue: prismaMock,
      },
    ],
  }).compile();

  service = module.get<EmployeesService>(EmployeesService);
});

describe('create', () => {
  it('creates the user and employee through Prisma', async () => {
    userMock.first.mockResolvedValueOnce(null);
    userMock.create.mockResolvedValueOnce(employeeDtoFixture.user);
    employeeMock.create.mockResolvedValueOnce(employeeDtoFixture);

    const result = await service.create(createEmployeeDtoFixture);

    expect(result).toStrictEqual(employeeDtoFixture);
    expect(userMock.where).toHaveBeenCalledExactlyOnceWith(
      expect.any(Function),
    );
    expect(userMock.first).toHaveBeenCalledExactlyOnceWith();
    expect(userMock.create).toHaveBeenCalledExactlyOnceWith({
      name: createEmployeeDtoFixture.name,
      email: createEmployeeDtoFixture.email,
    });
    expect(employeeMock.create).toHaveBeenCalledExactlyOnceWith({
      userId: employeeDtoFixture.userId,
      position: createEmployeeDtoFixture.position,
    });
  });

  it('removes the user through Prisma when employee creation fails', async () => {
    const error = new Error('employee creation failed');
    userMock.first
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(employeeDtoFixture.user);
    userMock.create.mockResolvedValueOnce(employeeDtoFixture.user);
    userMock.delete.mockResolvedValueOnce(employeeDtoFixture.user);
    employeeMock.create.mockRejectedValueOnce(error);

    await expect(service.create(createEmployeeDtoFixture)).rejects.toBe(error);

    expect(employeeMock.create).toHaveBeenNthCalledWith(1, {
      userId: employeeDtoFixture.userId,
      position: createEmployeeDtoFixture.position,
    });
    expect(userMock.whereUnique).toHaveBeenNthCalledWith(2, {
      id: employeeDtoFixture.userId,
    });
    expect(userMock.delete).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findAll', () => {
  it('returns employees with their users loaded through Prisma', async () => {
    employeeMock.all.mockResolvedValueOnce([employeeDtoFixture]);

    const result = await service.findAll();

    expect(result).toStrictEqual([employeeDtoFixture]);
    expect(employeeMock.all).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findOne', () => {
  it('loads the employee and its user through Prisma', async () => {
    employeeMock.first.mockResolvedValueOnce(employeeDtoFixture);

    const result = await service.findOne(employeeDtoFixture.id);

    expect(result).toStrictEqual(employeeDtoFixture);
    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeDtoFixture.id,
    });
    expect(employeeMock.first).toHaveBeenCalledExactlyOnceWith();
  });

  it('throws when Prisma finds no employee', async () => {
    employeeMock.first.mockResolvedValueOnce(null);

    await expect(service.findOne(employeeDtoFixture.id)).rejects.toThrow(
      EmployeeNotFoundError,
    );

    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeDtoFixture.id,
    });
    expect(userMock.whereUnique).not.toHaveBeenCalled();
  });
});

describe('update', () => {
  it('updates the employee user through Prisma', async () => {
    const updateEmployeeDto = { name: 'Updated Employee' };
    const updatedUser = { ...employeeDtoFixture.user, ...updateEmployeeDto };
    employeeMock.first.mockResolvedValueOnce(employeeDtoFixture);
    userMock.first
      .mockResolvedValueOnce(employeeDtoFixture.user)
      .mockResolvedValueOnce(employeeDtoFixture.user);
    userMock.update.mockResolvedValueOnce(updatedUser);

    const result = await service.update(
      employeeDtoFixture.id,
      updateEmployeeDto,
    );

    expect(result).toStrictEqual({
      ...employeeDtoFixture,
      user: updatedUser,
    });
    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeDtoFixture.id,
    });
    expect(userMock.whereUnique).toHaveBeenCalledWith({
      id: employeeDtoFixture.userId,
    });
    expect(userMock.update).toHaveBeenCalledExactlyOnceWith(updateEmployeeDto);
  });

  it('does not update the user when Prisma finds no employee', async () => {
    employeeMock.first.mockResolvedValueOnce(null);

    await expect(
      service.update(employeeDtoFixture.id, {
        name: 'Updated Employee',
      }),
    ).rejects.toThrow(EmployeeNotFoundError);

    expect(userMock.update).not.toHaveBeenCalled();
  });
});

describe('remove', () => {
  it('deletes only the employee through Prisma', async () => {
    const result = await service.remove(employeeDtoFixture.id);

    expect(result).toBeUndefined();
    expect(employeeMock.whereUnique).toHaveBeenLastCalledWith({
      id: employeeDtoFixture.id,
    });
    expect(employeeMock.delete).toHaveBeenCalledExactlyOnceWith();
    expect(userMock.delete).not.toHaveBeenCalled();
  });
});
