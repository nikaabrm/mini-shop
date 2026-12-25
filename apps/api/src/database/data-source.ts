import { DataSource } from 'typeorm';
import { getDatabaseOptions } from '../config/database.config.ts';

/** Used by the TypeORM CLI and the seed script. */
export default new DataSource(getDatabaseOptions());
