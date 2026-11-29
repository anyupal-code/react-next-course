#!/usr/bin/env bash
#
# Создаёт новый урок из _template.
#
#   ./scripts/new-lesson.sh 06 effects "Эффекты и загрузка данных"
#   ./scripts/new-lesson.sh 06 effects "Эффекты и загрузка данных" --install
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE="$ROOT/_template"

if [ $# -lt 3 ]; then
    echo "Использование: ./scripts/new-lesson.sh <номер> <слаг> \"<Название урока>\" [--install]"
    echo "Пример:        ./scripts/new-lesson.sh 06 effects \"Эффекты и загрузка данных\""
    exit 1
fi

NUMBER="$1"
SLUG="$2"
TITLE="$3"
INSTALL="${4:-}"

DIR="$ROOT/lesson-$NUMBER-$SLUG"

if [ -e "$DIR" ]; then
    echo "Ошибка: папка уже существует: $DIR"
    exit 1
fi

mkdir -p "$DIR"
cp -R "$TEMPLATE/." "$DIR/"

# подставляем значения-заглушки во все текстовые файлы
export NUMBER SLUG TITLE
find "$DIR" -type f \( -name '*.md' -o -name '*.html' -o -name '*.jsx' -o -name '*.js' -o -name '*.json' \) -print0 |
  while IFS= read -r -d '' file; do
      python3 - "$file" <<'PY'
import os, sys
path = sys.argv[1]
with open(path, encoding='utf-8') as f:
    text = f.read()
text = (text
    .replace('{{NUMBER}}', os.environ['NUMBER'])
    .replace('{{SLUG}}', os.environ['SLUG'])
    .replace('{{TITLE}}', os.environ['TITLE']))
with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
PY
  done

echo "Создан урок: lesson-$NUMBER-$SLUG"
echo "Дальше:"
echo "  1) cd lesson-$NUMBER-$SLUG"
echo "  2) npm install react@19 react-dom@19"
echo "  3) npm install -D vite@latest @vitejs/plugin-react@latest"
echo "  4) npm run dev"
echo
echo "Или сразу с установкой зависимостей:"
echo "  ./scripts/new-lesson.sh $NUMBER $SLUG \"$TITLE\" --install"

if [ "$INSTALL" = "--install" ]; then
    cd "$DIR"
    npm install react@19 react-dom@19
    npm install -D vite@latest @vitejs/plugin-react@latest
    echo "Зависимости установлены."
fi
