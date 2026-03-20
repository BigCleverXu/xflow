import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { CsrfMiddleware } from './csrf.middleware';

@Module({
  providers: [CsrfMiddleware],
  exports: [CsrfMiddleware],
})
export class SecurityMiddlewareModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CsrfMiddleware)
      .exclude(
        { path: 'api(.*)', method: RequestMethod.GET },
        { path: 'health', method: RequestMethod.ALL },
        { path: 'api-docs(.*)', method: RequestMethod.ALL },
      )
      .forRoutes('*');
  }
}
