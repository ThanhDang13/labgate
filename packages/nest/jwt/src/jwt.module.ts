import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@yasa/nest-config";

import { jwtConfig } from "./config";
import { JwtGuard } from "./jwt.guard";
import { JwtAdapter } from "./jwt.adapter";
import { TOKEN_SERVICE } from "./token-service.port";

@Global()
@Module({
  imports: [ConfigModule.forFeature(jwtConfig)],
  providers: [
    JwtGuard,
    {
      provide: TOKEN_SERVICE,
      useClass: JwtAdapter
    }
  ],
  exports: [JwtGuard, TOKEN_SERVICE]
})
export class JwtModule {}
