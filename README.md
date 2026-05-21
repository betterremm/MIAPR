# МиАПР — лабораторные работы

Репозиторий лабораторных работ по курсу «Методы и алгоритмы распознавания образов».

## Работы

| № | Папка | Тема | Запуск |
|---|-------|------|--------|
| 7 | [lab7-syntactic-recognition](./lab7-syntactic-recognition/) | Синтаксическое распознавание | `npm start` → :5173 |
| 8 | [lab8-grammar-inference](./lab8-grammar-inference/) | Вывод грамматики из выборки | `npm start` → :5174 |
| 9 | [lab9-neural-network](./lab9-neural-network/) | ИНС (персептрон / МСП) | `npm start` → :5175 |

## Быстрый старт

```bash
cd lab7-syntactic-recognition && npm start
cd lab8-grammar-inference && npm start
cd lab9-neural-network && npm start
```

Каждая лабораторная — статическое веб-приложение на **JavaScript (ES modules)** с графическим интерфейсом в браузере.

## Публикация на GitHub

```bash
gh auth login
cd F:\miapr
gh repo create miapr-labs --public --source=. --remote=origin --push
```
