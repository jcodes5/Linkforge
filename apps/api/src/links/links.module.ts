import { Module } from '@nestjs/common';
import { ApiKeysModule } from '../api-keys/api-keys.module';
import { AuthModule } from '../auth/auth.module';
import { RedirectsModule } from '../redirects/redirects.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';

@Module({
  imports: [ApiKeysModule, AuthModule, WorkspacesModule, RedirectsModule],
  controllers: [LinksController],
  providers: [LinksService],
})
export class LinksModule {}
