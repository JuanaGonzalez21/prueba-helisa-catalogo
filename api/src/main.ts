import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { origenCors } from './cors.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: origenCors(process.env.WEB_ORIGIN) });
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
