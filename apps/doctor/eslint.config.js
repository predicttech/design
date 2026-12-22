import { nextJsConfig } from "@workspace/eslint-config/next-js"

export default [
  ...nextJsConfig,
  {
    languageOptions: {
      parserOptions: { babelOptions: { parserOpts: { plugins: ["jsx"] } } },
    },
    files: ["src/**/*.{ts,tsx}"],
    rules: { "no-undef": "off", "no-unused-vars": "off" },
  },
]
