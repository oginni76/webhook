import { IsString, IsObject, IsDefined } from 'class-validator';

export class WebhookPayloadDto {
  @IsDefined()
  @IsString()
  event_type: string;

  @IsDefined()
  @IsObject()
  data: Record<string, any>; 
}