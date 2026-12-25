import { NestFactory } from '@nestjs/core';
import { DEFAULT_PORT } from './app.constants.js';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? DEFAULT_PORT);
