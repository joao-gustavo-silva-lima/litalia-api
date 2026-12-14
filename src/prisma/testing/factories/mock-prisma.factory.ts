import { Mock } from 'vitest';
import { db } from '../../db.js';
import { Procedure } from '@vitest/spy';

export function mockPrismaFactory<
  TDomain extends keyof typeof db.orm.public,
  TMethods extends keyof (typeof db.orm.public)[TDomain],
>(domain: TDomain, methods: TMethods[]) {
  if ((db.orm.public as any)[domain] === undefined) {
    throw new Error(
      `Domain "${domain}" is not a existent contract emitted domain.`,
    );
  }

  const mock = {
    db: {
      orm: {
        public: {
          [domain]: methods.reduce(
            (acc, key) => ({
              ...acc,
              [key]: vi.fn().mockReturnThis(),
            }),
            {},
          ),
        },
      },
    },
  };

  return {
    mock,
    shortHandMock: mock.db.orm.public[domain] as {
      [K in TMethods]: Mock<Procedure>;
    },
  };
}
