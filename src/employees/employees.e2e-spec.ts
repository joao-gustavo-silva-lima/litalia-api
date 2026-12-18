import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../config/configure-app.js';
import { db } from '../prisma/db.js';
import { EmployeePosition } from './dtos/employee.dto.js';
import { EmployeesModule } from './employees.module.js';
import { createEmployeeDtoFixture } from './testing/fixture/create-employee-dto.fixture.js';
import { employeeResponseFixture } from './testing/fixture/employee-response.fixture.js';

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [EmployeesModule],
  }).compile();

  app = module.createNestApplication();

  configureApp(app);

  await app.init();
});

beforeEach(async () => {
  await db.orm.public.Employee.where({}).deleteAll();
  await db.orm.public.Customer.where({}).deleteAll();
  await db.orm.public.User.where({}).deleteAll();
});

describe('POST /employees', () => {
  it('should create an employee and its associated user', async () => {
    const response = await request(app.getHttpServer())
      .post('/employees')
      .set('Content-Type', 'application/json')
      .send(createEmployeeDtoFixture);

    expect(response.status).toBe(201);
    expect(response.body).toStrictEqual(employeeResponseFixture);

    const employee = await db.orm.public.Employee.whereUnique({
      id: response.body.id,
    }).first();
    const user = await db.orm.public.User.whereUnique({
      id: response.body.userId,
    }).first();

    expect(employee).toMatchObject({
      id: response.body.id,
      userId: response.body.userId,
      position: createEmployeeDtoFixture.position,
    });
    expect(user).toMatchObject({
      id: response.body.userId,
      name: createEmployeeDtoFixture.name,
      email: createEmployeeDtoFixture.email,
    });
  });

  it('should respond with 400 when payload is invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/employees')
      .set('Content-Type', 'application/json')
      .send({
        ...createEmployeeDtoFixture,
        name: '',
      });

    expect(response.status).toBe(400);
  });

  it('should respond with 409 when user email already exists', async () => {
    await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);

    const response = await request(app.getHttpServer())
      .post('/employees')
      .send({
        ...createEmployeeDtoFixture,
        position: EmployeePosition.CHEF,
      });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');
  });
});

describe('GET /employees', () => {
  it('should return all employees with their associated users', async () => {
    await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);

    const response = await request(app.getHttpServer()).get('/employees');

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual([employeeResponseFixture]);
  });
});

describe('GET /employees/:id', () => {
  it('should return the employee with its associated user', async () => {
    const created = await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);

    const response = await request(app.getHttpServer()).get(
      `/employees/${created.body.id}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual(employeeResponseFixture);
  });

  it('should respond with 404 when employee does not exist', async () => {
    const response = await request(app.getHttpServer()).get(
      '/employees/00000000-0000-4000-8000-000000000001',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('EMPLOYEE_NOT_FOUND');
  });
});

describe('PATCH /employees/:id', () => {
  it('should update the employee user details', async () => {
    const created = await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);
    const updateEmployeeDto = {
      name: 'Updated Employee',
      email: 'updated@email.com',
    };

    const response = await request(app.getHttpServer())
      .patch(`/employees/${created.body.id}`)
      .set('Content-Type', 'application/json')
      .send(updateEmployeeDto);

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual({
      ...employeeResponseFixture,
      user: expect.objectContaining(updateEmployeeDto),
    });

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user).toMatchObject(updateEmployeeDto);
  });

  it('should respond with 400 and interrupt the update when payload is invalid', async () => {
    const created = await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);

    const response = await request(app.getHttpServer())
      .patch(`/employees/${created.body.id}`)
      .set('Content-Type', 'application/json')
      .send({ name: '' });

    expect(response.status).toBe(400);

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user?.name).toBe(createEmployeeDtoFixture.name);
  });

  it('should respond with 404 when employee does not exist', async () => {
    const response = await request(app.getHttpServer())
      .patch('/employees/00000000-0000-4000-8000-000000000001')
      .send({ name: 'Updated Employee' });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('EMPLOYEE_NOT_FOUND');
  });

  it('should respond with 409 and interrupt the update when email already exists', async () => {
    await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);
    const created = await request(app.getHttpServer())
      .post('/employees')
      .send({
        ...createEmployeeDtoFixture,
        email: 'other@email.com',
        position: EmployeePosition.CHEF,
      });

    const response = await request(app.getHttpServer())
      .patch(`/employees/${created.body.id}`)
      .send({ email: createEmployeeDtoFixture.email });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user?.email).toBe('other@email.com');
  });
});

describe('DELETE /employees/:id', () => {
  it('should remove the employee and preserve its associated user', async () => {
    const created = await request(app.getHttpServer())
      .post('/employees')
      .send(createEmployeeDtoFixture);

    const response = await request(app.getHttpServer()).delete(
      `/employees/${created.body.id}`,
    );

    expect(response.status).toBe(204);
    expect(
      await db.orm.public.Employee.whereUnique({
        id: created.body.id,
      }).first(),
    ).toBeNull();
    expect(
      await db.orm.public.User.whereUnique({
        id: created.body.userId,
      }).first(),
    ).not.toBeNull();
  });

  it('should respond with 404 when employee does not exist', async () => {
    const response = await request(app.getHttpServer()).delete(
      '/employees/00000000-0000-4000-8000-000000000001',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('EMPLOYEE_NOT_FOUND');
  });
});

afterAll(async () => {
  await app.close();
});
