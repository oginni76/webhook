import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WebhookModule } from './webhook/webhook.module';
import { ConfigModule } from '@nestjs/config';
import { ExampleService } from './example/example.service';
import { ExampleModule } from './example/example.module';
import { ConfigService } from '@nestjs/config';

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
      }),
    }),
    ExampleModule,
  ],
  controllers: [AppController],
  providers: [AppService, ExampleService],
})
export class AppModule {}
