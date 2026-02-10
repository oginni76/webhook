import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WebhookPayload } from './interfaces/webhook-payload.interface';
import { HttpService } from '@nestjs/axios';
import type { WebhookModuleOptions } from './interfaces/webhook-options.interface';
import { WEBHOOK_OPTIONS } from './webhook.constants';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WebhookService {
    private readonly options: WebhookModuleOptions;
    private readonly secret: string;
    private readonly handlers = new Map<string, (data: any) => Promise<void>>();

    constructor(
        @Inject(WEBHOOK_OPTIONS) options: WebhookModuleOptions,
        private readonly configService: ConfigService,
        private eventEmitter: EventEmitter2,
        private httpService: HttpService,

    ) {
        this.options = options;
        this.secret = this.configService.get<string>(options.secretEnvKey ?? 'WEBHOOK_SECRET')!;

        if (!this.secret) {
        throw new Error(`Webhook secret not found in env: ${this.options.secretEnvKey}`);
        }
    }

    registerHandler(eventType: string, handler: (data: any) => Promise<void>): void {
    this.handlers.set(eventType, handler);
    }

    async processPayload(payload: WebhookPayload, correlationId: string): Promise<void> {
        const logPrefix = `[Correlation: ${correlationId}]`;


        const handler = this.handlers.get(payload.event_type);
        if (handler) {
            console.log(`${logPrefix} Executing handler for ${payload.event_type}`);
            await handler(payload.data).catch((err) => {
                console.error(`${logPrefix} Handler failed for ${payload.event_type}:`, err);
            });
        } else {
            //default handler -structured log
            console.log(`${logPrefix} [Webhook] Unhandled event`, {
                event_type: payload.event_type,
                timestamp: new Date().toISOString(),
                payload_summary: payload.data ? Object.keys(payload.data) : null,
            });
        }

        // Internal event
        if (this.options.emitInternalEvents !== false) {
            this.eventEmitter.emit('webhook.received', {
                ...payload,
                correlationId
            });
        }
        // Others can listen with @OnEvent('webhook.received')

//         //Configurable: Later, use Module options to pass secret, notifyUrl, etc.
// //For reusability: When importing WebhookModule.forRoot({ secret: '...', notifyUrl: '...' })
//         const notifyUrl = 'https://configurable-url.com';
//         await this.httpService.post(notifyUrl, payload).toPromise()//send outward
//     }

        // External notification
        if (this.options.notifyUrl) {
            try {
                await firstValueFrom(
                    this.httpService.post(this.options.notifyUrl, payload, {
                        timeout: 5000,
                        //forwarding trace and include id in headers for next server
                        headers: {'X-Correlation-Id': correlationId}
                    }),
                );
            } catch (err) {
              console.error(`${logPrefix}Failed to send external webhook notification:`, err);
            }
        }
    }
}
