# Что делать, если не работает

Единый справочник по реальным ошибкам курса. Сначала найдите свой **симптом** в таблице, потом — причину.

## Порядок диагностики (30 секунд, которые экономят час)

1. **Прочитайте сообщение целиком.** Не «ничего не работает», а конкретный текст: `Failed to resolve import`, `404 main.jsx`, `Invalid hook call`.
2. **Два места, где живут ошибки:** Console в браузере (F12) и терминал, где запущен `npm run dev`. Ошибка почти всегда уже там.
3. **Перезапустите dev-сервер** (`Ctrl+C` → `npm run dev`). Половина проблем (белый экран после падения сервера) лечится этим.
4. **Переустановите зависимости:** `rm -rf node_modules package-lock.json && npm install`.
5. **Готовьте вопрос по шаблону:** что делал → что ожидал → что получил → что уже проверил. Такой вопрос решается за минуту.

---

## 1. Запуск и окружение

| Симптом | Причина | Решение |
|---|---|---|
| `npm: команда не найдена` / `node: command not found` | Node.js не установлен или не в PATH | Установить Node.js LTS ([урок 0](lesson-00-setup/README.md)), **перезапустить терминал** |
| `node -v` работает в одном терминале, но не в другом | PATH настроен только в одном профиле (например, только в `~/.bashrc`) | Добавить `~/.local/node/bin` в PATH в профиль, который использует ваш терминал/IDE |
| `npm ERR! code EACCES` / `permission denied` | Попытка ставить пакеты глобально через `sudo` или без прав на папку | Не запускать `sudo npm`; поставить Node через nvm; проверить владельца папки проекта |
| PowerShell: `невозможно загрузить файл npm.ps1, так как выполнение сценариев отключено` | Политика выполнения Windows | Использовать `cmd`/Git Bash **или** `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Port 5173 is in use` / `EADDRINUSE` | Уже запущен другой dev-сервер (в том числе от другого урока) | `Ctrl+C` в старом терминале, либо `npm run dev -- --port 5174` |
| `Cannot find module 'vite'` / `'react'` | Не выполнен `npm install` или зависимости «побились» | `npm install`; если не помогло — переустановить `node_modules` |
| `Vite requires Node.js version 20.19+` | Старая версия Node (часто из репозитория Linux) | Поставить LTS через nvm или официальный архив |
| Сборка падает после обновления зависимостей | Несовместимые версии | `rm -rf node_modules package-lock.json && npm install`; зафиксировать версии в `package.json` |
| `crypto.randomUUID is not a function` | Страница открыта в небезопасном контексте (`file://`, http без localhost) | Открывать через `http://localhost:5173`; fallback: `String(Date.now())` |

---

## 2. Страница пустая или не обновляется

| Симптом | Причина | Решение |
|---|---|---|
| **Белый экран** + в консоли `Failed to load resource: 404` на `src/main.jsx` | `index.html` открыт напрямую (`file://`) или через встроенный предпросмотр IDE (`localhost:63342/...`) | Запустить `npm run dev` и открыть адрес из терминала. Это ошибка №1 на курсе |
| Вместо приложения текст «Страница открыта без сборщика» | То же самое — урок 2–5 сами показывают такую подсказку | Запустить через `npm run dev` |
| Белый экран, в консоли `Uncaught ReferenceError: ReactDOM is not defined` | Старый вариант урока без сборщика (CDN), а в React 19 UMD-сборок нет | Использовать версию урока на Vite (папка `.legacy-cdn` — только архив) |
| Белый экран, ошибок в консоли нет | В `#root` ничего не рендерится: ошибка была в момент загрузки, но её скрыли, или `main.jsx` не подключён | Проверить `<script type="module" src="/src/main.jsx">` в `index.html`; смотреть Console с включённым «Preserve log» |
| Сохранил файл — страница не обновилась | Dev-сервер упал или перезапускается | Смотреть терминал; `Ctrl+C` → `npm run dev` |
| Открывается старый урок / не тот проект | В браузере открыт адрес другого урока (порты 5173/5174…) | Посмотреть порт в терминале текущего урока |
| `Failed to resolve import "./components/UserCard.jsx"` | Опечатка в пути или в регистре букв | Проверить точный путь и расширение; регистр важен |

---

## 3. Ошибки React

| Симптом / текст | Причина | Решение |
|---|---|---|
| `useState is not defined` / `useEffect is not defined` | Нет импорта | `import { useState } from 'react';` |
| `Invalid hook call` | Хук вызван вне компонента, внутри условия/цикла — **или** в проекте две копии React | Вызывать хуки в начале функции компонента, без условий; проверить, что `react` один в `node_modules` |
| `Too many re-renders` / `Maximum update depth exceeded` | `setState(...)` вызван в теле компонента, а не в обработчике/эффекте | Вызывать в `onClick`, `onSubmit`, `useEffect` |
| `Each child in a list should have a unique "key" prop` | Нет `key` у элементов из `map` | `key={item.id}` на корневом элементе списка |
| На экране появилась цифра `0` | `{tasks.length && <List />}` при пустом массиве | `{tasks.length > 0 && <List />}` |
| `Cannot read properties of undefined (reading 'map')` | Компоненту не передали массив (опечатка в имени props) | Проверить имя props; `tasks = []` по умолчанию |
| `Objects are not valid as a React child` | В JSX вставили объект: `{task}` | Вставлять примитив: `{task.title}` |
| `Each child ... key` + «прыгающие» галочки/текст после сортировки | `key={index}` | `key` из стабильного `id` |
| `You provided a 'value' prop to a form field without an 'onChange' handler` | Контролируемое поле без обработчика | Добавить `onChange` или использовать `defaultValue` |
| `You provided a 'checked' prop to a form field without an 'onChange' handler` | Управляемый чекбокс без `onChange` | `checked={...} onChange={...}` или `defaultChecked` |
| Страница перезагружается при отправке формы | Нет `event.preventDefault()` | Первая строка обработчика `onSubmit` |
| Клик по кнопке фильтра «отправляет форму» | Кнопка внутри `<form>` по умолчанию `type="submit"` | `type="button"` у кнопок, которые не отправляют |
| Компонент не отображается | Имя со строчной буквы (`userCard`) | Имя компонента — с большой: `<UserCard />` |
| `Warning: validateDOMNesting(...): <div> cannot appear as a descendant of <p>` | Неверная вложенность HTML | Не вкладывать блочные элементы в `<p>` |
| В dev-режиме `console.log` срабатывает дважды | Это `<StrictMode>`: React специально вызывает компоненты дважды | Не ошибка; в production такого нет |
| `Objects are not valid as a React child` при `{...props}` | Разложили объект в JSX детей | Использовать конкретные поля |

---

## 4. IDE и редактор (WebStorm / IDEA / VS Code)

| Симптом | Причина | Решение |
|---|---|---|
| Адрес вида `localhost:63342/react-next-course/...` и пустой экран | Встроенный предпросмотр IDE вместо dev-сервера | Запускать `npm run dev`: терминал в папке урока или двойной клик по скрипту `dev` в панели npm |
| WebStorm подчёркивает JSX красным в `index.html` | IDE не знает, что это HTML-шаблон Vite | Файл остаётся рабочим; открывать страницу в браузере через `npm run dev` |
| Автосохранение выключено — HMR не срабатывает | Настройки IDE | Settings → System Settings → Save files automatically |
| В консоли Windows кракозябры вместо русских букв | Кодировка консоли | `chcp 65001` или использовать Git Bash |
| Не появляются вкладки `⚛ Components` в DevTools | Не установлено расширение React DevTools | Установить расширение и перезагрузить страницу с React |

---

## 5. Git и GitHub

| Симптом | Причина | Решение |
|---|---|---|
| `нечего коммитить, нет изменений в рабочем каталоге` | Нечего коммитить: всё сохранено и закоммичено | Это нормально; проверьте `git status` |
| `fatal: No configured push destination` | Не подключён remote | `git remote add origin <url>`, проверить `git remote -v` |
| `refusing to allow a Personal Access Token to create or update workflow '.github/workflows/...' without 'workflow' scope` | У токена нет права на workflow-файлы | Дать токену `Workflows: Read and write` (fine-grained) или scope `workflow` (classic); либо перейти на SSH-ключ — ему scope не нужен |
| `remote: Support for password authentication was removed` | Ввели пароль аккаунта вместо токена | Personal access token или SSH |
| `Permission denied (publickey)` | SSH-ключ не создан или не добавлен в GitHub | `ssh-keygen`, затем `cat ~/.ssh/id_ed25519.pub` → github.com/settings/keys; проверить `ssh -T git@github.com` |
| `! [rejected] main -> main (fetch first)` | На remote уже есть коммиты (например, репозиторий создан с README) | `git pull --rebase origin main` → снова `git push` |
| `remote: Repository not found` | Репозиторий не создан, опечатка в имени или токен без доступа к нему | Проверить URL (`git remote -v`), права токена |
| Ушли только теги, ветки нет в GitHub | `git push --tags` без ветки | `git push -u origin main --tags` |
| `error: remote origin already exists` | Remote уже есть | `git remote set-url origin <url>` |
| `fatal: not a git repository` | Команда выполнена вне папки проекта | `cd` в папку проекта |

Быстрый цикл для нового урока:

~~~bash
cd lesson-06-effects
git add -A
git commit -m "feat(lesson-06): эффекты и загрузка данных"
git tag -a lesson-06 -m "Урок 6"
git push --follow-tags
~~~

---

## 6. Всё сломалось и непонятно почему

Пошаговый «ребут» — выполняйте по порядку, пока не заработает:

~~~bash
# 1. остановить всё
Ctrl+C   # в терминале с dev-сервером

# 2. в папке урока
npm install

# 3. если не помогло — полная переустановка
rm -rf node_modules package-lock.json
npm install

# 4. проверить, что проект вообще собирается
npm run build

# 5. запустить заново
npm run dev
~~~

Если сборка (`npm run build`) проходит, а экран пустой — проблема в браузере или в адресе, а не в коде.

Если не проходит — читайте последние 10 строк ошибки: там указан файл и строка.

---

## Как добавить сюда новую ошибку

Нашли проблему, которой здесь нет? Добавьте строку в подходящую таблицу по шаблону:

| Симптом (точный текст ошибки) | Причина | Решение |
|---|---|---|

Чем точнее симптом (с текстом из консоли), тем быстрее следующий читатель найдёт ответ.
