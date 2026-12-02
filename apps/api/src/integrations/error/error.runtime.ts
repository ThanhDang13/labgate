import {
  errorRuntime as builder,
  bootstrapHandler,
  transportHandler,
  workerHandler,
  shutdownHandler,
  processHandler
} from "@labgate/runtime-error";
import { serializer } from "@yasa/nest-error";
import { httpExceptionNormalizer } from "@yasa/nest-error";
import { appConfig } from "@labgate/api/integrations/config";

const isProd = appConfig.get().isProd;
const errorSerializer = serializer()
  .includeParams(!isProd)
  .includeStack(!isProd)
  .includeCause(!isProd)
  .build();

export const errorRuntime = builder
  .serializer(errorSerializer)
  .handler(bootstrapHandler)
  .handler(processHandler)
  .handler(transportHandler)
  .handler(workerHandler())
  .handler(shutdownHandler)
  .normalizer(httpExceptionNormalizer)
  .build();
