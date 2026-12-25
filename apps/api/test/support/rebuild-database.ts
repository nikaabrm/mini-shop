import { DataSource, type DataSourceOptions } from 'typeorm';

/** Creates an empty database with the current tables, replacing an older one of that name. */
export async function rebuildDatabase(options: DataSourceOptions, name: string): Promise<void> {
  const admin = await new DataSource({
    ...options,
    entities: [],
    migrations: [],
  }).initialize();
  await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${name}"`);
  await admin.destroy();

  const rebuilt = await new DataSource({
    ...options,
    database: name,
  } as DataSourceOptions).initialize();
  await rebuilt.runMigrations();
  await rebuilt.destroy();
}
