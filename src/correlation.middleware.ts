import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // 1. Check if the sender already provided an ID, otherwise generate a new UUID
    const correlationId = (req.headers['x-correlation-id'] as string) || uuidv4();

    // 2. Attach it to the request object so the Controller can find it
    req['correlationId'] = correlationId;

    // 3. Optional: Set it in the response header so the client knows the ID too
    res.setHeader('X-Correlation-Id', correlationId);

    next();
  }
}