// import { handleBootstrapError } from "@labgate/api/error-handler.js";

// process.on("uncaughtException", (err) => {
//   void handleBootstrapError(err);
// });

// process.on("unhandledRejection", (reason) => {
//   void handleBootstrapError(reason);
// });

// import { migrate } from "@labgate/runtime-drizzle";
// import { databaseConfig } from "@labgate/api/integrations/config";

// // Load the database config
// databaseConfig.load(process.env);
// const dbUrl = databaseConfig.get().url;

// migrate(dbUrl)
//   .then(() => process.exit(0))
//   .catch((err) => {
//     void handleBootstrapError(err);
//   });
