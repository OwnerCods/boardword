module.exports = {
  arrowParens: "avoid",  // Не ставить скобки вокруг одного аргумента в стрелочных функциях: x => x
  printWidth: 120,       // Максимальная длина строки перед переносом
  tabWidth: 2,           // Размер отступа (в пробелах)
  trailingComma: "all",  // Всегда добавлять запятые в конце объектов/массивов
  semi: true,           // Без точек с запятой (если нужно — добавьте)
  singleQuote: false,    // Использовать двойные кавычки (если нужно одинарные — поменяйте на true)
  jsxSingleQuote: false, // Двойные кавычки в JSX
  endOfLine: "lf",       // Единообразие переносов строк (lf — Unix, crlf — Windows)

  // Сортировка импортов
  importOrder: [
    "^react$",           // react
    "^next/(.*)$",       // next/*
    "<THIRD_PARTY_MODULES>",  // Сторонние библиотеки (node_modules)
    "^@heroicons/(.*)$", // @heroicons/*
    "^~~/(.*)$",         // Алиас ~~/ (часто используется вместо @/)
    "^[./]"              // Локальные модули (./ или ../)
  ],
  importOrderSeparation: true,     // Добавлять пустую строку между группами
  importOrderSortSpecifiers: true, // Сортировка внутри импортов (импорты в алфавитном порядке)
  importOrderCaseInsensitive: true, // Игнорировать регистр при сортировке

  plugins: [
    require.resolve("@trivago/prettier-plugin-sort-imports"), // Плагин для сортировки
    "prettier-plugin-tailwindcss"  // Если используете Tailwind (добавьте в package.json)
  ]
};