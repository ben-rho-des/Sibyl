/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ["@sibyl/config/eslint/nextjs.js"],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: true,
  },
};
