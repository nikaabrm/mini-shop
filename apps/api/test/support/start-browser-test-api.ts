import { rebuildDatabase } from './rebuild-database.ts';

/**
 * Starts the API for the browser tests, with its own freshly filled database.
 * Plain Node cannot run the decorators in src, so this uses the build in dist-test.
 */
const build = (path: string): Promise<unknown> =>
  import(new URL(`../../dist-test/${path}`, import.meta.url).href);

const { getDatabaseOptions } = (await build(
  'config/database.config.js',
)) as typeof import('../../src/config/database.config.ts');

const TEST_DATABASE = 'shop_browser_test';
await rebuildDatabase(getDatabaseOptions(), TEST_DATABASE);

process.env.DB_NAME = TEST_DATABASE;
await build('database/seeds/run-seed.js');
await build('main.js');
