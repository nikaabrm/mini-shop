import { DataSource } from 'typeorm';
import { getDatabaseOptions } from '../../src/config/database.config.ts';

const TEST_DATABASE = 'shop_test';

/** Rebuilds a separate test database, so the tests never touch development data. */
export default async function setup(): Promise<void> {
  const options = getDatabaseOptions();

  const admin = await new DataSource({
    ...options,
    entities: [],
    migrations: [],
  } as typeof options).initialize();
  await admin.query(`DROP DATABASE IF EXISTS "${TEST_DATABASE}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${TEST_DATABASE}"`);
  await admin.destroy();

  const test = await new DataSource({
    ...options,
    database: TEST_DATABASE,
  } as typeof options).initialize();
  await test.runMigrations();
  await test.destroy();
}
