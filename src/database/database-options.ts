import { fileURLToPath } from 'node:url';
import type { DataSourceOptions } from 'typeorm';

/** 서버와 CLI가 같은 Entity·마이그레이션 경로를 사용하도록 묶는다. */
export function createDatabaseOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities: [fileURLToPath(new URL('../**/*.entity.js', import.meta.url))],
    migrations: [fileURLToPath(new URL('./migrations/*.js', import.meta.url))],
    synchronize: false,
    migrationsRun: false,
  };
}
