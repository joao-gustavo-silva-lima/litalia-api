import { INestApplication, ValidationPipe } from '@nestjs/common';
import { configDotenv } from 'dotenv';
import { LoggerInterceptor } from '../common/interceptors/logger.interceptor.js';

const NODE_ENV = process.env.NODE_ENV === 'test' ? 'test' : 'development';

configDotenv({
  path: `config/.env.${NODE_ENV}`,
});

export function configureApp(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalInterceptors(new LoggerInterceptor());
}
