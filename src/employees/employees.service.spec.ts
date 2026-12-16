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

const userId = '00000000-0000-4000-8000-000000000001';
const employeeId = '00000000-0000-4000-8000-000000000002';
const user = {
  id: userId,
  name: createEmployeeDtoFixture.name,
  email: createEmployeeDtoFixture.email,
};
const employee = {
  id: employeeId,
  userId,
  position: employeeDtoFixture.position,
};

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
    userMock.create.mockResolvedValueOnce(user);
    employeeMock.create.mockResolvedValueOnce(employee);

    const result = await service.create(createEmployeeDtoFixture);

    expect(result).toStrictEqual({ ...employee, user });
    expect(userMock.where).toHaveBeenCalledExactlyOnceWith(
      expect.any(Function),
    );
    expect(userMock.first).toHaveBeenCalledExactlyOnceWith();
    expect(userMock.create).toHaveBeenCalledExactlyOnceWith({
      name: createEmployeeDtoFixture.name,
      email: createEmployeeDtoFixture.email,
    });
    expect(employeeMock.create).toHaveBeenCalledExactlyOnceWith({
      userId,
      position: createEmployeeDtoFixture.position,
    });
  });

  it('removes the user through Prisma when employee creation fails', async () => {
    const error = new Error('employee creation failed');
    userMock.first.mockResolvedValueOnce(null).mockResolvedValueOnce(user);
    userMock.create.mockResolvedValueOnce(user);
    userMock.delete.mockResolvedValueOnce(user);
    employeeMock.create.mockRejectedValueOnce(error);

    await expect(service.create(createEmployeeDtoFixture)).rejects.toBe(error);

    expect(employeeMock.create).toHaveBeenNthCalledWith(1, {
      userId,
      position: createEmployeeDtoFixture.position,
    });
    expect(userMock.whereUnique).toHaveBeenNthCalledWith(2, {
      id: userId,
    });
    expect(userMock.delete).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findAll', () => {
  it('returns employees with their users loaded through Prisma', async () => {
    employeeMock.all.mockResolvedValueOnce([{ ...employee, user }]);

    const result = await service.findAll();

    expect(result).toStrictEqual([{ ...employee, user }]);
    expect(employeeMock.all).toHaveBeenCalledExactlyOnceWith();
  });
});

describe('findOne', () => {
  it('loads the employee and its user through Prisma', async () => {
    employeeMock.first.mockResolvedValueOnce({ ...employee, user });

    const result = await service.findOne(employeeId);

    expect(result).toStrictEqual({ ...employee, user });
    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeId,
    });
    expect(employeeMock.first).toHaveBeenCalledExactlyOnceWith();
  });

  it('throws when Prisma finds no employee', async () => {
    employeeMock.first.mockResolvedValueOnce(null);

    await expect(service.findOne(employeeId)).rejects.toThrow(
      EmployeeNotFoundError,
    );

    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeId,
    });
    expect(userMock.whereUnique).not.toHaveBeenCalled();
  });
});

describe('update', () => {
  it('updates the employee user through Prisma', async () => {
    const updateEmployeeDto = { name: 'Updated Employee' };
    const updatedUser = { ...user, ...updateEmployeeDto };
    employeeMock.first.mockResolvedValueOnce(employee);
    userMock.first.mockResolvedValueOnce(user).mockResolvedValueOnce(user);
    userMock.update.mockResolvedValueOnce(updatedUser);

    const result = await service.update(employeeId, updateEmployeeDto);

    expect(result).toStrictEqual({ ...employee, user: updatedUser });
    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeId,
    });
    expect(userMock.whereUnique).toHaveBeenCalledWith({ id: userId });
    expect(userMock.update).toHaveBeenCalledExactlyOnceWith(updateEmployeeDto);
  });

  it('does not update the user when Prisma finds no employee', async () => {
    employeeMock.first.mockResolvedValueOnce(null);

    await expect(
      service.update(employeeId, { name: 'Updated Employee' }),
    ).rejects.toThrow(EmployeeNotFoundError);

    expect(userMock.update).not.toHaveBeenCalled();
  });
});

describe('remove', () => {
  it('deletes only the employee through Prisma', async () => {
    employeeMock.delete.mockResolvedValueOnce({ ...employee, user });

    const result = await service.remove(employeeId);

    expect(result).toStrictEqual({ ...employee, user });
    expect(employeeMock.whereUnique).toHaveBeenCalledExactlyOnceWith({
      id: employeeId,
    });
    expect(employeeMock.delete).toHaveBeenCalledExactlyOnceWith();
    expect(userMock.delete).not.toHaveBeenCalled();
  });
});
