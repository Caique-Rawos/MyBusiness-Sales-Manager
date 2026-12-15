import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser = require('cookie-parser');
import { AppModule } from './app.module';
import { CHAVE_API_SECURITY } from './modules/chave_api/presentation/decorators/autenticar-por-chave-api.decorator';
import { CHAVE_API_HEADER } from './modules/chave_api/presentation/guards/chave-api.guard';
import { ensureSchemaExists } from './shared/database/ensure-schema';
import { CATALOG_SCHEMA } from './shared/database/typeorm-options';

async function bootstrap() {
  await ensureSchemaExists(CATALOG_SCHEMA);
  const app = await NestFactory.create(AppModule);
  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((origin) =>
    origin.trim().replace(/\/$/, ''),
  ) ?? ['http://localhost:5173'];
  app.enableCors({ origin: corsOrigin, credentials: true });
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('MyBusiness Sales Manager API')
    .setDescription('API de gestão de vendas')
    .setVersion('2.0')
    .addApiKey({ type: 'apiKey', in: 'header', name: CHAVE_API_HEADER }, CHAVE_API_SECURITY)
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3000);
}
bootstrap();
