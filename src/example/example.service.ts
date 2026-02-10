import { Injectable, OnModuleInit } from '@nestjs/common';
import { WebhookService } from '../webhook/webhook.service';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class ExampleService implements OnModuleInit {
  constructor(private readonly webhookService: WebhookService) {}

  //testing event emitter is shouting to rest of app
  @OnEvent('webhook.received')
  handleInternalAudit(payload: any) {
  console.log(`[Audit Log] Verified event ${payload.event_type} was broadcast with ID: ${payload.correlationId}`);
}

  onModuleInit() {
    // Register custom handler on startup
    this.webhookService.registerHandler('user_created', async (data: any) => {
      console.log('[Custom Handler] New user created:', data.name);
      // Real logic: e.g., send welcome email, update DB
    });

    this.webhookService.registerHandler('order_placed', async (data: any) => {
      console.log('[Custom Handler] Order placed:', data.orderId);
      // e.g., notify warehouse
    });
  }
}