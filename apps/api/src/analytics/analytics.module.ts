import { Module } from '@nestjs/common';
import { ApiKeysModule } from '../api-keys/api-keys.module';
import { AuthModule } from '../auth/auth.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsQueueService } from './analytics.queue';
import { AnalyticsRepository } from './analytics.repository';
import { AnalyticsService } from './analytics.service';
import { EmbeddedClickWorkerService } from './embedded-click-worker.service';

@Module({
  imports: [ApiKeysModule, AuthModule, WorkspacesModule],
  controllers: [AnalyticsController],
  providers: [
    AnalyticsRepository,
    AnalyticsService,
    AnalyticsQueueService,
    EmbeddedClickWorkerService,
  ],
  exports: [AnalyticsQueueService],
})
export class AnalyticsModule {}
