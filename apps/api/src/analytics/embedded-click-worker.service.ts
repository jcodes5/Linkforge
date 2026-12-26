import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CLICK_EVENT_JOB_NAME,
  CLICK_EVENTS_QUEUE_NAME,
  clickEventJobSchema,
  type ClickEventJob,
} from '@linkforge/contracts';
import { processClickEvent } from '@linkforge/database';
import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { DatabaseService } from '../database/database.service';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message || error.name : 'unknown error';
}

@Injectable()
export class EmbeddedClickWorkerService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(EmbeddedClickWorkerService.name);
  private readonly enabled: boolean;
  private readonly concurrency: number;
  private readonly redisUrl: string;
  private connection?: Redis;
  private worker?: Worker<ClickEventJob>;
  private shuttingDown = false;

  constructor(
    private readonly database: DatabaseService,
    config: ConfigService,
  ) {
    this.enabled = config.getOrThrow<boolean>('EMBEDDED_WORKER_ENABLED');
    this.concurrency = config.getOrThrow<number>('ANALYTICS_CLICK_CONCURRENCY');
    this.redisUrl = config.getOrThrow<string>('REDIS_URL');
  }

  onApplicationBootstrap(): void {
    if (!this.enabled) {
      return;
    }

    const connection = new Redis(this.redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: true,
      retryStrategy: (attempt) => Math.min(attempt * 250, 5000),
    });
    this.connection = connection;

    connection.on('error', (error: Error) => {
      this.logger.error(
        JSON.stringify({
          event: 'analytics.worker.redis_error',
          error: errorMessage(error),
        }),
      );
    });

    try {
      const worker = new Worker<ClickEventJob>(
        CLICK_EVENTS_QUEUE_NAME,
        async (job) => {
          if (job.name !== CLICK_EVENT_JOB_NAME) {
            throw new Error(`Unsupported job name: ${job.name}`);
          }

          const payload = clickEventJobSchema.parse(job.data);

          await processClickEvent(this.database.db, payload);
        },
        {
          connection,
          concurrency: this.concurrency,
        },
      );
      this.worker = worker;

      worker.on('failed', (job, error) => {
        this.logger.error(
          JSON.stringify({
            event: 'analytics.worker.job_failed',
            jobId: job?.id ?? null,
            eventId: typeof job?.data?.eventId === 'string' ? job.data.eventId : null,
            error: errorMessage(error),
          }),
        );
      });

      worker.on('error', (error: Error) => {
        this.logger.error(
          JSON.stringify({
            event: 'analytics.worker.queue_error',
            error: errorMessage(error),
          }),
        );
      });

      void worker
        .waitUntilReady()
        .then(() => {
          if (this.shuttingDown) {
            return;
          }

          this.logger.log(
            JSON.stringify({
              event: 'analytics.worker.ready',
              mode: 'embedded',
              queue: CLICK_EVENTS_QUEUE_NAME,
              concurrency: this.concurrency,
            }),
          );
        })
        .catch((error: unknown) => {
          if (this.shuttingDown) {
            return;
          }

          this.logger.error(
            JSON.stringify({
              event: 'analytics.worker.start_failed',
              error: errorMessage(error),
            }),
          );
        });
    } catch (error) {
      this.worker = undefined;
      this.connection = undefined;
      connection.disconnect();
      this.logger.error(
        JSON.stringify({
          event: 'analytics.worker.start_failed',
          error: errorMessage(error),
        }),
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.shuttingDown) {
      return;
    }

    this.shuttingDown = true;

    const worker = this.worker;
    const connection = this.connection;
    this.worker = undefined;
    this.connection = undefined;

    if (!worker && !connection) {
      return;
    }

    this.logger.log(JSON.stringify({ event: 'analytics.worker.shutting_down', mode: 'embedded' }));

    if (worker) {
      try {
        await worker.close();
      } catch (error) {
        this.logger.warn(
          JSON.stringify({
            event: 'analytics.worker.close_failed',
            error: errorMessage(error),
          }),
        );
      }
    }

    if (connection) {
      if (connection.status === 'ready') {
        try {
          await connection.quit();
        } catch (error) {
          this.logger.warn(
            JSON.stringify({
              event: 'analytics.worker.redis_close_failed',
              error: errorMessage(error),
            }),
          );
          connection.disconnect();
        }
      } else {
        connection.disconnect();
      }
    }
  }
}
