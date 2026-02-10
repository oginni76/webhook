import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WebhookModule } from './webhook/webhook.module';
import { ConfigModule } from '@nestjs/config';
import { ExampleService } from './example/example.service';
import { ExampleModule } from './example/example.module';
import { ConfigService } from '@nestjs/config';
import { CorrelationMiddleware } from './correlation.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true}),

    WebhookModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // This ensures ConfigService is READY before we ask for the key
        secretEnvKey: 'WEBHOOK_SECRET', 
        emitInternalEvents: true,
        notifyUrl: 'https://webhook.site/94f62113-0f2d-42f4-94d9-b3067e3795ca',
      }),
    }),
    ExampleModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
    .apply(CorrelationMiddleware)
    .forRoutes('*');
  }
}
