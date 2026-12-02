import { Module } from "@nestjs/common";
import { ConfigModule } from "@yasa/nest-config";
import { appConfig, authConfig, databaseConfig, loggerConfig, otelConfig } from "./app.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      env: process.env
    }),
    ConfigModule.forFeature(appConfig),
    ConfigModule.forFeature(authConfig),
    ConfigModule.forFeature(loggerConfig),
    ConfigModule.forFeature(otelConfig)
  ],
  exports: [ConfigModule]
})
export class ConfigIntegration {}
