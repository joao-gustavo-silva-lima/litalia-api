import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../config/configure-app.js';
import { db } from '../prisma/db.js';
import { CustomersModule } from './customers.module.js';
import { createCustomerDtoFixture } from './testing/fixtures/create-customer-dto.fixture.js';
import { customerResponseFixture } from './testing/fixtures/customer-response.fixture.js';

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [CustomersModule],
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

describe('POST /customers', () => {
  it('should create a customer and its associated user', async () => {
    const response = await request(app.getHttpServer())
      .post('/customers')
      .set('Content-Type', 'application/json')
      .send(createCustomerDtoFixture);

    expect(response.status).toBe(201);
    expect(response.body).toStrictEqual(customerResponseFixture);

    const customer = await db.orm.public.Customer.whereUnique({
      id: response.body.id,
    }).first();
    const user = await db.orm.public.User.whereUnique({
      id: response.body.userId,
    }).first();

    expect(customer).toMatchObject({
      id: response.body.id,
      userId: response.body.userId,
    });
    expect(user).toMatchObject(createCustomerDtoFixture);
  });

  it('should respond with 400 when payload is invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/customers')
      .set('Content-Type', 'application/json')
      .send({
        ...createCustomerDtoFixture,
        name: '',
      });

    expect(response.status).toBe(400);
  });

  it('should respond with 409 when user email already exists', async () => {
    await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);

    const response = await request(app.getHttpServer())
      .post('/customers')
      .send({
        ...createCustomerDtoFixture,
        name: 'Another Customer',
      });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');
  });
});

describe('GET /customers', () => {
  it('should return all customers with their associated users', async () => {
    await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);

    const response = await request(app.getHttpServer()).get('/customers');

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual([customerResponseFixture]);
  });
});

describe('GET /customers/:id', () => {
  it('should return the customer with its associated user', async () => {
    const created = await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);

    const response = await request(app.getHttpServer()).get(
      `/customers/${created.body.id}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual(customerResponseFixture);
  });

  it('should respond with 404 when customer does not exist', async () => {
    const response = await request(app.getHttpServer()).get(
      '/customers/00000000-0000-4000-8000-000000000001',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('CUSTOMER_NOT_FOUND');
  });
});

describe('PATCH /customers/:id', () => {
  it('should update the associated user details', async () => {
    const created = await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);
    const updateCustomerDto = {
      name: 'Updated Customer',
      email: 'updated-customer@email.com',
    };

    const response = await request(app.getHttpServer())
      .patch(`/customers/${created.body.id}`)
      .set('Content-Type', 'application/json')
      .send(updateCustomerDto);

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual({
      ...customerResponseFixture,
      user: {
        ...customerResponseFixture.user,
        ...updateCustomerDto,
      },
    });

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user).toMatchObject(updateCustomerDto);
  });

  it('should respond with 400 and interrupt the update when payload is invalid', async () => {
    const created = await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);

    const response = await request(app.getHttpServer())
      .patch(`/customers/${created.body.id}`)
      .set('Content-Type', 'application/json')
      .send({ name: '' });

    expect(response.status).toBe(400);

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user?.name).toBe(createCustomerDtoFixture.name);
  });

  it('should respond with 404 when customer does not exist', async () => {
    const response = await request(app.getHttpServer())
      .patch('/customers/00000000-0000-4000-8000-000000000001')
      .send({ name: 'Updated Customer' });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('CUSTOMER_NOT_FOUND');
  });

  it('should respond with 409 and interrupt the update when email already exists', async () => {
    await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);
    const created = await request(app.getHttpServer())
      .post('/customers')
      .send({
        ...createCustomerDtoFixture,
        email: 'another-customer@email.com',
      });

    const response = await request(app.getHttpServer())
      .patch(`/customers/${created.body.id}`)
      .send({ email: createCustomerDtoFixture.email });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');

    const user = await db.orm.public.User.whereUnique({
      id: created.body.userId,
    }).first();

    expect(user?.email).toBe('another-customer@email.com');
  });
});

describe('DELETE /customers/:id', () => {
  it('should remove the customer and preserve its associated user', async () => {
    const created = await request(app.getHttpServer())
      .post('/customers')
      .send(createCustomerDtoFixture);

    const response = await request(app.getHttpServer()).delete(
      `/customers/${created.body.id}`,
    );

    expect(response.status).toBe(204);
    expect(
      await db.orm.public.Customer.whereUnique({
        id: created.body.id,
      }).first(),
    ).toBeNull();
    expect(
      await db.orm.public.User.whereUnique({
        id: created.body.userId,
      }).first(),
    ).not.toBeNull();
  });

  it('should respond with 404 when customer does not exist', async () => {
    const response = await request(app.getHttpServer()).delete(
      '/customers/00000000-0000-4000-8000-000000000001',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('CUSTOMER_NOT_FOUND');
  });
});

afterAll(async () => {
  await app.close();
});
