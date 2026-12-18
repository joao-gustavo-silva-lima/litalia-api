import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './config/configure-app.js';
import { Logger } from './common/logger/logger.service.js';
import { parseEnvironmentVariables } from './config/parse-environment-variables.js';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    parseEnvironmentVariables();
    configureApp(app);

    await app.listen(process.env.PORT ?? 3000);
  } catch (error) {
    Logger.fatal({
      error,
      context: 'main',
      message: 'A fatal error ocurred during the bootstrap',
    });
    process.exit(1);
  }
}
await bootstrap();
