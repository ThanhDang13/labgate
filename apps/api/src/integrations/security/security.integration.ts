import { Global, Module } from "@nestjs/common";

import { JwtModule } from "@yasa/nest-jwt";

@Global()
@Module({
  imports: [JwtModule],
  exports: [JwtModule]
})
export class SecurityIntegration {}
