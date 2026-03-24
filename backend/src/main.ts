import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from '@/app.module';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { SecurityInterceptor } from '@/common/interceptors/security.interceptor';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';
import { AllExceptionsFilter } from '@/common/filters/all-exceptions.filter';
import { SanitizationService } from '@/common/services/sanitization.service';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());

  app.useGlobalInterceptors(new TransformInterceptor());

  const sanitizationService = app.get(SanitizationService);
  app.useGlobalInterceptors(new SecurityInterceptor(sanitizationService));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const isProduction = process.env.NODE_ENV === 'production';
  const allowedOrigins =
    process.env.CORS_ALLOWED_ORIGINS?.split(',').map((o) => o.trim()) || [];
  app.enableCors({
    origin: isProduction && allowedOrigins.length > 0 ? allowedOrigins : true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.use((req: any, res: any, next: any) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const config = new DocumentBuilder()
    .setTitle('Workflow API')
    .setDescription(
      `Workflow management system API documentation

## 统一响应格式

所有接口返回数据遵循以下格式：

\`\`\`json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
\`\`\`

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| code | number | 业务状态码，0 表示成功 |
| message | string | 响应消息 |
| data | any | 响应数据 |

### 分页数据格式

分页接口的 data 字段结构：

\`\`\`json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
\`\`\`

### 业务状态码

| 状态码 | 含义 |
|--------|------|
| 0 | 成功 |
| 400 | 参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 409 | 冲突 |
| 500 | 服务器错误 |
`,
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  logger.log('Application is running on: http://localhost:3000');
  logger.log('Swagger documentation: http://localhost:3000/api');
}
bootstrap();
