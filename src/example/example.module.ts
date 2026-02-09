import { Module } from '@nestjs/common';
import { ExampleService } from './example.service';
import { WebhookModule } from 'src/webhook/webhook.module';


@Module({
  imports: [WebhookModule.forRoot()], // Already exported WebhookService
  providers: [ExampleService],
})
export class ExampleModule {}