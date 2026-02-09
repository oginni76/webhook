import { Injectable, OnModuleInit } from '@nestjs/common';
import { WebhookService } from '../webhook/webhook.service'; // Adjust path

@Injectable()
export class ExampleService implements OnModuleInit {
  constructor(private readonly webhookService: WebhookService) {}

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