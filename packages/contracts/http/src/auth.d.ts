import "@yasa/dsl-http";

declare module "@yasa/dsl-http" {
  interface AuthMethods {
    jwt: void;
    none: void;
  }
}

export {};
