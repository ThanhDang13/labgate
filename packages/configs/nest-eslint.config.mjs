import baseConfig from "@yasa/configs/eslint";

export default [
  ...baseConfig,
  {
    files: [
      "**/*.ts",
      "**/*.tsx",
      "**/*.cts",
      "**/*.mts",
      "**/*.js",
      "**/*.jsx",
      "**/*.cjs",
      "**/*.mjs"
    ],
    // Override or add rules here
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "off",
        {
          prefer: "type-imports",
          fixStyle: "separate-type-imports"
        }
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@nestjs/common",
              importNames: ["Logger"],
              message: "Use a log() DSL event instead of Nest's Logger. Import LoggerService if you need the type."
            }
          ]
        }
      ]
    }
  }
];
