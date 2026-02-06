import { Controller, Post, Body, Res, Req, BadRequestException } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Response } from 'express';
import * as nodeCrypto from 'crypto';
import { ConfigService } from '@nestjs/config';


@Controller('webhook')
export class WebhookController {
    constructor(private configService: ConfigService) {}

    @Post()
    async handleWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Body() parsedBody: any,  
        @Res() res: Response
    ) {
        const secret = this.configService.get<string>('SECRET_KEY');
        
        if (!secret) {
        throw new Error('SECRET_KEY missing');
        }

        const signature = req.headers['x-signature'] as string;

        //verify done
        if(!signature) {
            throw new BadRequestException('Missing signature')
        }

        if (!req.rawBody) {
            throw new BadRequestException('Missing request body');
        }

        const isValid = this.validateSignature(req.rawBody, signature, secret);

        if(!isValid) {
            throw new BadRequestException('Invalid signature');
        }

        console.log('Payload verified successfully:', parsedBody);

        //process async
        //this.webhookService.processPayload(parsedBody);
        res.status(202).send('Accepted')
    }

    private validateSignature(rawBody: string | Buffer, receivedSignature: string, secret:string): boolean {
        const hmac = nodeCrypto.createHmac('sha256', secret);
        hmac.update(rawBody);
        const computed = 'sha256=' + hmac.digest('hex');

        try {
            return nodeCrypto.timingSafeEqual(
                Buffer.from(computed, 'utf-8'),
                Buffer.from(receivedSignature, 'utf-8')
            );
        } catch (err) {
            //lengths differ - invalid
            return false;
        }
    }
}