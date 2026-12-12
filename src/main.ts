import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './common/config/configure-app.js';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    configureApp(app);

    await app.listen(process.env.PORT ?? 3000);
  } catch (error) {
    console.log('An error ocurred during the bootstrap:', error);
    process.exit(1);
  }
}
await bootstrap();
