declare module "@yasa/dsl-policy" {
  interface Origins {
    http: {
      readonly raw: unknown;
      readonly identity: unknown;
    };
    internal: {
      readonly raw: unknown;
      readonly identity: unknown;
    };
  }
}

export {};
