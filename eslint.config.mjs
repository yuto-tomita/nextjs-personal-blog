import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      ".wrangler/**",
      "node_modules/**",
      "next-env.d.ts",
      "_posts/**",
    ],
  },
];

export default eslintConfig;
