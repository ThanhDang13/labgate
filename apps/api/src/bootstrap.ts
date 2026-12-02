import { NestFactory } from "@nestjs/core";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { FastifyAdapter } from "@nestjs/platform-fastify";
import { AppModule } from "@labgate/api/app.module";
import type { INestApplication } from "@nestjs/common";
import { cleanupOpenApiDoc, SwaggerModule, DocumentBuilder } from "@yasa/nest-http";
import { NestLoggerAdapter } from "@yasa/nest-logger";
import { APP_STARTED } from "@labgate/api/integrations/logger/logs/app-started.log";
import { ClsService } from "nestjs-cls";
import { appConfig } from "@labgate/api/integrations/config/app.config";
import { randomBytes } from "crypto";

const instancePrefix = randomBytes(2).toString("hex");
let reqSeq = 0;

function generateFastReqId(req: {
  headers: Record<string, string | string[] | undefined>;
}): string {
  const incoming = req.headers["x-request-id"];

  if (typeof incoming === "string" && incoming.length > 0 && incoming.length <= 64) {
    return incoming;
  }

  if (reqSeq >= 2_147_483_647) {
    reqSeq = 0;
  }
  reqSeq += 1;

  return `${instancePrefix}-${reqSeq.toString(36)}`;
}

export async function bootstrap(): Promise<INestApplication> {
  const config = appConfig.get();
  const port = config.port;
  const hotPathSet = config.hotPathSet;

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      bodyLimit: 10 * 1024 * 1024,
      trustProxy: true,
      genReqId: generateFastReqId,
      requestIdHeader: "x-request-id",
      connectionTimeout: 30_000,
      requestTimeout: 60_000,
      keepAliveTimeout: 72_000,
      forceCloseConnections: "idle",
      maxParamLength: 200
    }),
    { logger: new NestLoggerAdapter(), abortOnError: false }
  );

  app.setGlobalPrefix("api");
  app.enableCors({
    origin: true,
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
    maxAge: 86_400
  });
  app.enableShutdownHooks();

  if (config.swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(config.swaggerTitle)
      .setDescription(config.swaggerDescription)
      .setVersion(config.version)
      .addBearerAuth(
        {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          in: "header",
          name: "Authorization"
        },
        "jwt"
      )
      .build();

    const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(config.swaggerPath, app, cleanupOpenApiDoc(documentFactory()));
  }

  const cls = app.get(ClsService);
  const fastifyInstance = app.getHttpAdapter().getInstance();

  fastifyInstance.addHook("onRequest", (req, _reply, done) => {
    const qIndex = req.url.indexOf("?");
    const pathname = qIndex === -1 ? req.url : req.url.slice(0, qIndex);

    if (hotPathSet.has(pathname)) {
      done();
      return;
    }

    cls.run(done);
  });

  await app.listen({
    port: port,
    host: "0.0.0.0",
    backlog: 4096
  });

  APP_STARTED.log({
    url: `http://localhost:${port}/api`,
    ...(config.swaggerEnabled ? { docsUrl: `http://localhost:${config.port}/api/docs` } : {})
  });

  return app;
}
