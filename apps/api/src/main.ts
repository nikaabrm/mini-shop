import { NestFactory } from '@nestjs/core';
import { API_PREFIX, DEFAULT_PORT } from './app.constants.js';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix(API_PREFIX);
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? DEFAULT_PORT);
