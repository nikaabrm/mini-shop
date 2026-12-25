import { NestFactory } from '@nestjs/core';
import { DEFAULT_PORT } from './app.constants.ts';
import { AppModule } from './app.module.ts';
import { configureApp } from './app.setup.ts';

const app = await NestFactory.create(AppModule);
configureApp(app);
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? DEFAULT_PORT);
