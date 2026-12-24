import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals, ...nextTypescript,
  // Copied from React Bits and shadcn/ui; kept as published so they are easy to update.
  { files: ["src/components/bits/**", "src/components/ui/**"], rules: { "react-hooks/refs": "off", "react-hooks/exhaustive-deps": "off", "react-hooks/immutability": "off", "react-hooks/set-state-in-effect": "off", "@next/next/no-img-element": "off" }, linterOptions: { reportUnusedDisableDirectives: "off" } },
  globalIgnores([".next/**", "next-env.d.ts", "test-results/**", "playwright-report/**"]),
]);
