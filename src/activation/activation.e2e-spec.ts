import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { configureApp } from '../config/configure-app.js';
import { ActivationModule } from './activation.module.js';

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [ActivationModule],
  }).compile();

  app = module.createNestApplication();

  configureApp(app);

  await app.init();
});

describe.skip('');

afterAll(async () => {
  await app.close();
});
