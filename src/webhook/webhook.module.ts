import { Module, DynamicModule, Global } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { HttpModule } from '@nestjs/axios';
import { WebhookModuleAsyncOptions, WebhookModuleOptions } from './interfaces/webhook-options.interface';
import { ConfigModule } from '@nestjs/config';
import { WEBHOOK_OPTIONS } from './webhook.constants';


@Global()
@Module({})
export class WebhookModule {
  static forRoot(options: WebhookModuleOptions = {}): DynamicModule {
    return {
      global: true,
      module: WebhookModule,
      imports: [HttpModule, EventEmitterModule.forRoot()],
      controllers: [WebhookController],
      providers: [WebhookService,
        {
          provide: WEBHOOK_OPTIONS,
          useValue: {
            secretEnvKey: 'WEBHOOK_SECRET',
            emitInternalEvents: true,
            ...options,
          },
        },
      ],
      exports: [WebhookService],
    };
  }

  static forRootAsync(options: WebhookModuleAsyncOptions): DynamicModule {
    return {
      global: true,
      module: WebhookModule,
      imports: [
        ConfigModule,
        HttpModule,
        EventEmitterModule.forRoot(),
        ...(options.imports || [])
      ],
      controllers: [WebhookController],
      providers: [
        WebhookService,
        {
          provide: WEBHOOK_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
      ],
      exports: [WebhookService]
    }
  }
}