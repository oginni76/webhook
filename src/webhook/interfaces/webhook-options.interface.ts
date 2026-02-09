export interface WebhookModuleOptions {
  /**
   * Name of the environment variable that contains the webhook secret
   * @default 'SECRET_KEY'
   */
  secretEnvKey?: string;

  /**
   * URL to forward the full payload to (external notification)
   */
  notifyUrl?: string;

  /**
   * Whether to emit internal events
   * @default true
   */
  emitInternalEvents?: boolean;
}

export interface WebhookModuleAsyncOptions {
  useFactory: (...args: any[]) => WebhookModuleOptions | Promise<WebhookModuleOptions>;
  inject?: any[];
  imports?: any[];
}