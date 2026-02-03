import { defineConfig } from "eslint/config";
import prettierPlugin from "eslint-plugin-prettier";

export default defineConfig([
  {
    // Базовые настройки ESLint для Next.js
    extends: ["next/core-web-vitals"],
    
    plugins: {
      prettier: prettierPlugin,
    },

    rules: {
      // TypeScript правила
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      
      // Правила форматирования (должны совпадать с .prettierrc.js)
      "prettier/prettier": [
        "error",  // Изменено с "warn" на "error" для строгости
        {
          arrowParens: "avoid",
          printWidth: 120,
          tabWidth: 2,
          trailingComma: "all",
          semi: false,       // Должно совпадать с .prettierrc.js
          singleQuote: false, // Должно совпадать с .prettierrc.js
          jsxSingleQuote: false,
          endOfLine: "lf",   // Изменено с "auto" на "lf" для единообразия
        },
      ],
      
      // Дополнительные ESLint правила для согласованности
      "quotes": ["error", "double"], // Явно указываем двойные кавычки
      "semi": ["error", "never"],    // Запрещаем точки с запятой
    },
  },
]);