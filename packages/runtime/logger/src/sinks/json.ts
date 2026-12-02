import { sink, type LogSink } from "@yasa/dsl-logger";

export interface JsonSinkOptions {
  readonly structured?: boolean;
}

export function createJsonSink(options: JsonSinkOptions = {}): LogSink {
  const structured = options.structured ?? true;

  return sink().write((record) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: record.level,
      event: record.event,
      ...(structured ? record.fields : { fields: record.fields })
    };

    console.log(JSON.stringify(logEntry));
  }).build();
}
