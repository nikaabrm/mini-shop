import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseOptions } from '../config/database.config.ts';

@Module({
  imports: [TypeOrmModule.forRootAsync({ useFactory: getDatabaseOptions })],
})
export class DatabaseModule {}
