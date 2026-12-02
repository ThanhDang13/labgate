import { Module, OnApplicationShutdown } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { ConfigIntegration, otelConfig } from "@labgate/api/integrations/config";
import { DatabaseIntegration } from "@labgate/api/integrations/database/database.integration";
import { ErrorIntegration } from "@labgate/api/integrations/error/error.integration";
import { LoggerIntegration } from "@labgate/api/integrations/logger/logger.integration";
import { TraceIntegration } from "@labgate/api/integrations/trace/trace.integration";
import { SecurityIntegration } from "@labgate/api/integrations/security/security.integration";
// import { QueueModule } from "@labgate/api/integrations/queue";
// import { CacheModule } from "@labgate/api/integrations/cache";
// import { S3Module } from "@labgate/api/integrations/s3/s3.integration";
import { IdentityModule } from "@labgate/api/modules/identity/identity.module";
import { ContractModule } from "@yasa/nest-http";
import { PolicyIntegration } from "@labgate/api/integrations/policy";
import { ClsModule } from "nestjs-cls";
import { AccessControlModule } from "@labgate/api/modules/access-control/access-control.module";
@Module({
  imports: [
    CqrsModule.forRoot(),
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: false,
        saveReq: false,
        saveRes: false
      }
    }),
    PolicyIntegration,
    ContractModule,
    ConfigIntegration,
    LoggerIntegration,
    TraceIntegration,
    ErrorIntegration,
    SecurityIntegration,
    DatabaseIntegration,
    // QueueModule, // Uncomment when you need job processing
    // CacheModule, // Uncomment when you need caching
    // S3Module, // Uncomment when you need file storage
    IdentityModule,
    AccessControlModule
  ],
  providers: [],
  controllers: []
})
export class AppModule implements OnApplicationShutdown {
  async onApplicationShutdown() {
    if (otelConfig.get().enabled) {
      const { shutdownOtel } = await import("./instrumentation.js");
      await shutdownOtel();
    }
  }
}
