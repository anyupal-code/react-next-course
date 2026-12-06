# Курс: React 19 и Next.js

Практический курс от «обычного HTML + JS» до задеплоенного приложения на Next.js.
Каждый урок — отдельная папка с теорией (`README.md`), практикой (`TASKS.md`) и рабочим кодом.

## Как устроен курс

| Модуль | Урок | Папка | Статус |
|--------|------|-------|--------|
| **0. Подготовка** | 0. Окружение: Node.js, npm, git, редактор, DevTools | [`lesson-00-setup`](lesson-00-setup) | ✅ готов |
| **1. Введение и проблема** | 1. Проблема старого подхода (HTML + JS) | [`lesson-01-the-problem`](lesson-01-the-problem) | ✅ готов |
| **2. React 19** | 2. Vite, компоненты, JSX, props | [`lesson-02-react-intro`](lesson-02-react-intro) | ✅ готов |
| | 3. Состояние и интерактивность (`useState`) | [`lesson-03-react-state`](lesson-03-react-state) | ✅ готов |
| | 4. Условный рендеринг, списки и `key` | [`lesson-04-conditional-lists`](lesson-04-conditional-lists) | ✅ готов |
| | 5. Формы и подъём состояния | [`lesson-05-forms`](lesson-05-forms) | ✅ готов |
| | 6. Эффекты и загрузка данных (`useEffect`, `fetch`) | [`lesson-06-effects`](lesson-06-effects) | ✅ готов |
| | 7. TypeScript в React | [`lesson-07-typescript`](lesson-07-typescript) | ✅ готов |
| **3. Next.js** | 8. Зачем Next.js, `create-next-app`, структура проекта | [`lesson-08-next-intro`](lesson-08-next-intro) | ✅ готов |
| | 9. App Router: файловый роутинг, `Link` | [`lesson-09-app-router`](lesson-09-app-router) | ✅ готов |
| | 10. Серверные компоненты (RSC) | [`lesson-10-server-components`](lesson-10-server-components) | ✅ готов |
| | 11. Загрузка данных и кэширование | [`lesson-11-data-fetching`](lesson-11-data-fetching) | ✅ готов |
| | 12. Server Actions и мутации | [`lesson-12-server-actions`](lesson-12-server-actions) | ✅ готов |
| **4. Инструменты** | 13. Tailwind CSS | `lesson-13-tailwind` | 🚧 план |
| | 14. ESLint, Prettier, git-флоу | `lesson-14-tooling` | 🚧 план |
| **5. Проект** | 15. Итоговый проект (трекер задач) | `lesson-15-project` | 🚧 план |
| | 16. Сборка и деплой на Vercel | `lesson-16-deploy` | 🚧 план |

Сквозная идея: **трекер задач** растёт вместе с курсом — от списка в состоянии (урок 4) до приложения с Server Actions и деплоем (уроки 12–16).

> ⚠️ Серверные компоненты и Server Actions **работают только вместе с фреймворком** (Next.js), поэтому они изучаются в модуле 3, а не в «чистом» React.

## Требования

* **Node.js LTS** (20.19+ / 22+) и npm — [nodejs.org](https://nodejs.org)
* Текстовый редактор (VS Code или WebStorm/IntelliJ IDEA)
* Браузер (Chrome/Firefox) с DevTools

Проверка:

```bash
node -v
npm -v
```

## Версии стека

Во всех уроках используются одинаковые версии (проверено `./scripts/check-versions.sh`):

| Пакет | Версия | Где |
|---|---|---|
| React / ReactDOM | 19.3.1 | все уроки |
| Vite | 8.4.0 | уроки 2–7 |
| @vitejs/plugin-react | 6.3.0 | уроки 2–7 |
| Next.js | 16.5.0 | уроки 8–12 |
| TypeScript | 7.0.2 | уроки 7–16 |

Перед публикацией или после обновления зависимостей: `./scripts/check-versions.sh` — упадёт, если версии разъехались.

## Как запустить любой урок

```bash
cd lesson-03-react-state   # папка нужного урока
npm install                # один раз
npm run dev                # dev-сервер с горячей перезагрузкой (http://localhost:5173)
```

Другие команды:

```bash
npm run build     # production-сборка в dist/
npm run preview   # локальный просмотр сборки
```

> **Уроки 1–7 — Vite** (порт 5173, сборка в `dist/`). **Уроки 8+ — Next.js**: `npm run dev` поднимает сервер на **порту 3000**, `npm run build` собирает в `.next/`, а посмотреть production-сборку можно через `npm run start` (а не `preview`).

> ⚠️ **Не открывайте `index.html` двойным кликом и не используйте встроенный предпросмотр IDE:** страница запускается только через `npm run dev` (Vite), иначе JSX не компилируется и вы увидите пустой экран (в консоли — `404` на `src/main.jsx`).

## Структура урока

```
lesson-XX-name/
├── README.md          ← теория: цель, объяснения, чек-лист, типичные ошибки
├── TASKS.md           ← практика: пошаговое задание, критерии готовности, разбор кода
├── index.html         ← HTML-страница (Vite берёт её как шаблон)
├── package.json       ← зависимости и команды
├── vite.config.js     ← конфигурация сборщика
└── src/
    ├── main.jsx       ← точка входа, рендер <App />
    ├── App.jsx        ← корневой компонент
    ├── components/    ← компоненты урока
    └── styles.css     ← стили
```

## Как проходить урок

1. Прочитать `README.md`, не пропуская раздел «Типичные ошибки».
2. Выполнить `TASKS.md` **самостоятельно** в отдельной папке (например, `my-lesson-03`).
3. Сверить результат с готовым кодом в папке урока.
4. Пройти чек-лист и критерии готовности из задания.

## Если что-то не работает
Смотрите [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) — справочник по реальным ошибкам курса: белый экран и `404 main.jsx`, `ReactDOM is not defined`, `Invalid hook call`, занятый порт, PowerShell, HMR не срабатывает и т. д.

## Для автора курса
* [`_template/`](_template) — скелет нового урока: `index.html` с подсказкой «страница открыта без сборщика», `main.jsx`, `vite.config.js`, заготовки README/TASKS.
* `./scripts/new-lesson.sh 06 effects "Эффекты и загрузка данных" --install` — создать папку урока из шаблона и сразу поставить React + Vite.
* `./scripts/build-all.sh` — собрать **все** уроки одной командой и увидеть, где разъехались зависимости (логи в `.build-logs/`). Стоит запускать после изменения общих файлов и перед публикацией.
* `./scripts/check-versions.sh` — проверить, что React / Next / Vite / TypeScript одной версии во всех уроках.
* git-флоу: один коммит на урок + тег `lesson-NN`. Тогда у студентов открывается дифф «что именно добавилось в этом уроке», а у вас — точка отката.

## История изменений

* **Добавлен урок 0 «Подготовка окружения»** и [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md): большинство первых проблем студентов — не про React, а про установку Node, запуск без Vite и встроенный предпросмотр IDE.
* **Появилась инфраструктура курса:** шаблон урока `_template/`, скрипты `scripts/new-lesson.sh` и `scripts/build-all.sh`, `.editorconfig`.
* **В уроки 2–5 добавлена подсказка** на случай открытия без Vite: вместо белого экрана показывается объяснение и нужные команды.

* **Уроки 2–3 переведены с CDN + Babel на Vite.** Причина: в React 19 удалены UMD-сборки (`react@19/umd/...` → 404), а без сборщика невозможно использовать TypeScript, Tailwind и Next.js. Старые версии сохранены в `.legacy-cdn/` внутри уроков как учебный архив.
* **RSC и Server Actions перенесены из модуля React в модуль Next.js** — они не работают без фреймворка.
* **TypeScript перенесён вперёд** (урок 7, до Next.js) — иначе примеры на Next.js нечитаемы.
