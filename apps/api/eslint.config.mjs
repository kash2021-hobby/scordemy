import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "node_modules", "src/generated"] },
  { files: ["src/**/*.ts", "prisma/**/*.ts"], extends: [tseslint.configs.recommended] },
);
