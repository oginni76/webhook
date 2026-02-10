# NestJS Secure Webhook System

A robust, production-ready Webhook handling system built with **NestJS**. This system manages incoming events, verifies security, traces requests across services, and forwards data to external partners.

---

## Key Features

* **HMAC Security:** Validates incoming requests using a secret key to ensure data integrity.
* **Request Tracing:** Implements **Correlation IDs** to track a single request across all logs.
* **Decoupled Architecture:** Uses an internal **Event Emitter** to notify different parts of the app without tangling code.
* **External Notifications:** Automatically forwards verified webhooks to a third-party URL (e.g., Webhook.site, Slack).
* **Input Validation:** Uses `class-validator` to ensure the incoming payload is formatted correctly.

---

## How It Works (The Lifecycle)

1.  **The Entry:** A request hits the server. The `CorrelationMiddleware` generates a unique ID (UUID) and attaches it to the request.
2.  **The Guard:** The `WebhookController` checks the `x-signature` header. It re-calculates the HMAC hash of the raw body using your `WEBHOOK_SECRET`. If they don't match, it rejects the request (401 Unauthorized).
3.  **The Service:** Once verified, the `WebhookService` takes over:
    * **Internal:** It "shouts" to the rest of the app that a new event arrived via `EventEmitter2`.
    * **Logic:** It looks for a specific "Handler" (like `user_created`) and runs the associated business logic.
    * **External:** It sends a copy of the data to your configured `notifyUrl` via Axios.

---


## Getting Started

### Environment Setup
Create a `.env` file in the root:
```env
WEBHOOK_SECRET=your_super_secret_key
PORT=3000
```

### npm i installs requirements

```bash
npm install @nestjs/axios @nestjs/event-emitter @nestjs/config class-validator class-transformer uuid
npm install --save-dev @types/uuid
```

### COnfigure the module in your src/app.module.ts
```
import { Module } from '@nestjs/common';
import { WebhookModule } from './webhook/webhook.module';

@Module({
  imports: [
    WebhookModule.forRootAsync({
      useFactory: () => ({
        secretEnvKey: 'WEBHOOK_SECRET', // Name of your .env variable
        //external url you want notification to go to
        notifyUrl: '[https://webhook.site/your-id](https://webhook.site/your-id)', // Optional: Forwarding URL
        emitInternalEvents: true,
      }),
    }),
  ],
})
export class AppModule {}
```

### Create a service to register your custom business logic
```
import { Injectable, OnModuleInit } from '@nestjs/common';
import { WebhookService } from './webhook/webhook.service';

@Injectable()
export class MyBusinessService implements OnModuleInit {
  constructor(private readonly webhookService: WebhookService) {}

  onModuleInit() {
    //For example this Handles user creation
    this.webhookService.registerHandler('user_created', async (data) => {
      console.log(`User ${data.name} has been verified and processed!`);
    });

    // Handle orders
    this.webhookService.registerHandler('order_placed', async (data) => {
      console.log(`Processing Order #${data.orderId}`);
    });
  }
}
```
### Testing - Send a POST request to /webhook with a valid signature

### Option A: Using Postman (Recommended)
URL: http://localhost:3000/webhook

Method: POST

Body (JSON):

```
{
  "event_type": "user_created",
  "data": { "name": "John Doe" }
}
```
#### Headers:

x-signature: (Generate a SHA256 HMAC of your body using your secret at FreeFormatter.com)

x-correlation-id: (Optional) Set a custom ID like MY-TEST-001 to see it appear in logs.

### Option B: Using a nodejs script
Create a file named test-webhook.js to quickly generate a valid request:
```
const crypto = require('crypto');
const secret = 'your-super-long-random-secret-key'; // Match your .env
const body = JSON.stringify({ event_type: 'user_created', data: { name: 'John' } });

const signature = crypto.createHmac('sha256', secret).update(body).digest('hex');
console.log('--- TEST DETAILS ---');
console.log('Header x-signature:', signature);
console.log('Body:', body);
```

### Note: Request body & secret key(env) must exactly be the same unless different keys would be generate by the app and by your service


## Monitoring & Logs
Every execution is tagged with a Correlation ID. If you provide one in the header, the app uses it; otherwise, it generates a new one.

Example Terminal Output:
```
[Correlation: 123-abc-456] Payload verified. Processing event: user_created
[Correlation: 123-abc-456] Executing handler for user_created
[Custom Handler] Welcome new user: John
```


