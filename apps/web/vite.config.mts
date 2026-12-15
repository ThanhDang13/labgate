/// <reference types="vitest" />

import {
  type ConfigEnv,
  defaultClientConditions,
  defaultServerConditions,
  defineConfig,
  loadEnv
} from "vite";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default ({ mode, command }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env = { ...process.env, ...env };

  const isDevServer = command === "serve";

  // These names must match each package's package.json.
  const ssrExternalPackages = [
    "@labgate/contracts-http",
    "@labgate/runtime-http",
    "@yasa/dsl-http",
    "@yasa/dsl-error",
    "@yasa/primitives"
  ];

  return defineConfig({
    root: import.meta.dirname,
    cacheDir: "../../node_modules/.vite/apps/web",

    resolve: {
      preserveSymlinks: false,
      conditions: ["@yasa/source", ...defaultClientConditions],
      alias: {
        "@labgate/web": path.resolve(import.meta.dirname, "./src"),
        "@yasa/react-ui": path.resolve(import.meta.dirname, "../../packages/react/ui/src")
      }
    },

    ssr: {
      resolve: {
        conditions: ["@yasa/source", ...defaultServerConditions],

        externalConditions: isDevServer
          ? [...defaultServerConditions]
          : ["@yasa/source", ...defaultServerConditions]
      }, // End of resolve

      ...(isDevServer ? { external: ssrExternalPackages } : {}),

      noExternal: isDevServer
        ? ["@yasa/react-ui"]
        : ["@yasa/react-ui", ...ssrExternalPackages]
    },

    optimizeDeps: {
      exclude: ssrExternalPackages
    },

    environments: {
      server: {
        build: {
          rollupOptions: {
            output: {
              entryFileNames: "[name].js",
              chunkFileNames: "[name].js",
              assetFileNames: "assets/[name].[hash].[ext]"
            }
          }
        }
      }
    },

    server: {
      port: 4200,
      host: true,
      allowedHosts: [env.VITE_SERVER_URL ? new URL(env.VITE_SERVER_URL).hostname : "localhost"],
      watch: {
        usePolling: true,
        interval: 1000
      }
    },

    preview: {
      port: 4200,
      host: "0.0.0.0"
    },

    plugins: [tanstackStart(), react(), tailwindcss()],

    build: {
      outDir: "./dist",
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: {
        transformMixedEsModules: true
      }
    }
  });
};
