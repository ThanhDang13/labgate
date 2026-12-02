import { Global, Module } from "@nestjs/common";

import { ErrorModule } from "@yasa/nest-error";
import { errorRuntime } from "@labgate/api/integrations/error/error.runtime";

@Global()
@Module({
  imports: [ErrorModule.forRoot({ runtime: errorRuntime })],
  exports: [ErrorModule]
})
export class ErrorIntegration {}
