import {
  defineConfig as ormConfig,
  postgres18,
  postgresDriver,
} from '@prisma/orm-postgres/config';
import { configDotenv } from 'dotenv';
import { definePrismaConfig } from 'prisma/config';

const NODE_ENV = process.env.NODE_ENV === 'test' ? 'test' : 'development';

configDotenv({
  path: `config/.env.${NODE_ENV}`,
});

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: './src/prisma/contract.prisma',
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
