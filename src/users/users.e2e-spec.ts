import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../common/config/configure-app.js';
import { db } from '../prisma/db.js';
import { createUserDtoFixture } from './testing/fixtures/create-user-dto.fixture.js';
import { UsersModule } from './users.module.js';
import { userDtoFixture } from './testing/fixtures/user-dto.fixture.js';
import { userResponseFixture } from './testing/fixtures/user-response.fixture.js';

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

afterAll(async () => {
  await app.close();
});
