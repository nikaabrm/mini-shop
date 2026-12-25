import { getDatabaseOptions } from '../../src/config/database.config.ts';
import { rebuildDatabase } from './rebuild-database.ts';

/** A separate test database, so the tests never touch development data. */
export default function setup(): Promise<void> {
  return rebuildDatabase(getDatabaseOptions(), 'shop_test');
}
