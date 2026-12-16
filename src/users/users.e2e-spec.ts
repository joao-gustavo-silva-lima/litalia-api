import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../config/configure-app.js';
import { db } from '../prisma/db.js';
import { createUserDtoFixture } from './testing/fixtures/create-user-dto.fixture.js';
import { userDtoFixture } from './testing/fixtures/user-dto.fixture.js';
import { userResponseFixture } from './testing/fixtures/user-response.fixture.js';
import { UsersModule } from './users.module.js';

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [UsersModule],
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

describe('POST /users', () => {
  it('should persist user in database and return the created resource', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .set('Content-Type', 'application/json')
      .send(createUserDtoFixture);

    expect(response.status).toBe(201);
    expect(response.body).toStrictEqual(userResponseFixture);

    const persistData = await db.orm.public.User.whereUnique({
      id: response.body.id,
    }).first();

    expect(persistData).not.toBeNull();
    expect(persistData).toStrictEqual({
      ...userDtoFixture,
      id: response.body.id,
    });
  });

  it('should respond with 400 and interrupt the creation when payload is invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .set('Content-Type', 'application/json')
      .send({
        name: '',
      });

    expect(response.status).toBe(400);
  });

  it('should respond with 409 and interrupt the creation when email already exists', async () => {
    await db.orm.public.User.create(createUserDtoFixture);

    const response = await request(app.getHttpServer())
      .post('/users')
      .set('Content-Type', 'application/json')
      .send(createUserDtoFixture);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');
  });
});

describe('GET /users', () => {
  it('should return all users', async () => {
    await db.orm.public.User.create(createUserDtoFixture);

    const response = await request(app.getHttpServer()).get('/users');

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual([userResponseFixture]);
  });
});

describe('GET /users/:id', () => {
  it('should return the user with the given ID', async () => {
    const user = await db.orm.public.User.create(createUserDtoFixture);

    const response = await request(app.getHttpServer()).get(
      `/users/${user.id}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual({
      ...userResponseFixture,
      id: user.id,
    });
  });

  it('should respond with 404 when user does not exist', async () => {
    const response = await request(app.getHttpServer()).get(
      '/users/00000000-0000-4000-8000-000000000000',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('USER_NOT_FOUND');
  });
});

describe('PATCH /users/:id', () => {
  it('should persist the updated user and return the updated resource', async () => {
    const user = await db.orm.public.User.create(createUserDtoFixture);
    const updateUserDto = {
      name: 'Updated Testing User',
    };

    const response = await request(app.getHttpServer())
      .patch(`/users/${user.id}`)
      .set('Content-Type', 'application/json')
      .send(updateUserDto);

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual({
      ...userResponseFixture,
      ...updateUserDto,
      id: user.id,
    });

    const persistData = await db.orm.public.User.whereUnique({
      id: user.id,
    }).first();

    expect(persistData).toStrictEqual({
      ...userDtoFixture,
      ...updateUserDto,
      id: user.id,
    });
  });

  it('should respond with 400 and interrupt the update when payload is invalid', async () => {
    const user = await db.orm.public.User.create(createUserDtoFixture);

    const response = await request(app.getHttpServer())
      .patch(`/users/${user.id}`)
      .set('Content-Type', 'application/json')
      .send({
        name: '',
      });

    expect(response.status).toBe(400);

    const persistData = await db.orm.public.User.whereUnique({
      id: user.id,
    }).first();

    expect(persistData).toStrictEqual({
      ...userDtoFixture,
      id: user.id,
    });
  });

  it('should respond with 404 when user does not exist', async () => {
    const response = await request(app.getHttpServer())
      .patch('/users/00000000-0000-4000-8000-000000000000')
      .set('Content-Type', 'application/json')
      .send({
        name: 'Updated Testing User',
      });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('USER_NOT_FOUND');
  });

  it('should respond with 409 and interrupt the update when email already exists', async () => {
    const existingUser = await db.orm.public.User.create(createUserDtoFixture);
    const userToUpdate = await db.orm.public.User.create({
      ...createUserDtoFixture,
      email: 'other@email.com',
    });

    const response = await request(app.getHttpServer())
      .patch(`/users/${userToUpdate.id}`)
      .set('Content-Type', 'application/json')
      .send({
        email: existingUser.email,
      });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('USER_EMAIL_ALREADY_EXISTS');

    const persistData = await db.orm.public.User.whereUnique({
      id: userToUpdate.id,
    }).first();

    expect(persistData).toStrictEqual({
      ...userDtoFixture,
      id: userToUpdate.id,
      email: 'other@email.com',
    });
  });
});

describe('DELETE /users/:id', () => {
  it('should remove the user from the database', async () => {
    const user = await db.orm.public.User.create(createUserDtoFixture);

    const response = await request(app.getHttpServer()).delete(
      `/users/${user.id}`,
    );

    expect(response.status).toBe(200);

    const persistData = await db.orm.public.User.whereUnique({
      id: user.id,
    }).first();

    expect(persistData).toBeNull();
  });

  it('should respond with 404 when user does not exist', async () => {
    const response = await request(app.getHttpServer()).delete(
      '/users/00000000-0000-4000-8000-000000000000',
    );

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('USER_NOT_FOUND');
  });
});

afterAll(async () => {
  await app.close();
});
