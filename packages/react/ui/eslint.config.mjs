import nx from "@nx/eslint-plugin";
import baseConfig from "@yasa/configs/eslint";

export default [
  ...baseConfig,
  ...nx.configs["flat/react"],
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
    // Override or add rules here
    rules: {}
  },
  {
    ignores: ["**/out-tsc"]
  }
];
