import { Global, Module } from "@nestjs/common";
import { DrizzleModule } from "@yasa/nest-drizzle";
import { primaryDatabase } from "./database.config";

@Global()
@Module({
  imports: [
    DrizzleModule.forRoot({
      runtime: primaryDatabase,
      transactions: {
        enabled: true,
        defaultTxOptions: {
          isolationLevel: "read committed"
        }
      }
    })
  ],
  exports: [DrizzleModule]
})
export class DatabaseIntegration {}
