/** @type {import("eslint").Linter.Config[]} */
const config = [
  {
    rules: {
      "no-console": "warn",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
]

module.exports = config
