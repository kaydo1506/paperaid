import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.react-router/**",
      "**/.turbo/**",
      "**/coverage/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      // TypeScript already catches references to undeclared variables via
      // type checking, and this rule produces false positives on global
      // ambient types (like JSX). The TypeScript ESLint docs recommend
      // turning it off for TS files.
      "no-undef": "off",
    },
  },
  prettier,
);
