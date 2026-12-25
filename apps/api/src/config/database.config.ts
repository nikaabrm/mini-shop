import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { entities } from '../database/entities.js';
import { migrations } from '../database/migrations/index.js';

const ROOT_ENV_FILE = join(import.meta.dirname, '../../../../.env');

/** One source of truth for the connection, shared by the app, the CLI and the tests. */
export function getDatabaseOptions(): DataSourceOptions {
  if (existsSync(ROOT_ENV_FILE)) {
    // Variables that are already set win over the file.
    process.loadEnvFile(ROOT_ENV_FILE);
  }
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER ?? 'shop',
    password: process.env.DB_PASSWORD ?? 'shop',
    database: process.env.DB_NAME ?? 'shop',
    entities,
    migrations,
    // gen_random_uuid() is built into PostgreSQL, so no extension has to be installed.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // The schema only ever changes through migrations.
    synchronize: false,
  };
}
