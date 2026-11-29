#!/usr/bin/env bash
#
# Собирает все уроки курса: проверяет, что каждый проект собирается без ошибок.
# Запуск из любой папки:  ./scripts/build-all.sh
#
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

if ! command -v npm >/dev/null 2>&1; then
    echo "Ошибка: npm не найден. Установите Node.js LTS (см. lesson-00-setup)."
    exit 1
fi

LOG_DIR="$ROOT/.build-logs"
mkdir -p "$LOG_DIR"

echo "Корень курса: $ROOT"
echo "Node: $(node -v 2>/dev/null || echo '?')   npm: $(npm -v 2>/dev/null || echo '?')"

ok=()
failed=()
skipped=()

for dir in "$ROOT"/lesson-*; do
    [ -d "$dir" ] || continue
    name="$(basename "$dir")"

    # уроки без сборщика (например, lesson-00-setup, lesson-01-the-problem) пропускаем
    if [ ! -f "$dir/package.json" ]; then
        skipped+=("$name")
        printf '\n— %s: нет package.json, пропуск\n' "$name"
        continue
    fi

    printf '\n=== %s ===\n' "$name"

    if [ ! -d "$dir/node_modules" ]; then
        printf 'устанавливаю зависимости...\n'
        if [ -f "$dir/package-lock.json" ]; then
            (cd "$dir" && npm ci --silent) || (cd "$dir" && npm install --silent)
        else
            (cd "$dir" && npm install --silent)
        fi
    fi

    if (cd "$dir" && npm run build --silent >"$LOG_DIR/$name.log" 2>&1); then
        ok+=("$name")
        # строка с итогом сборки, если она есть в логе
        grep -E "built in" "$LOG_DIR/$name.log" | tail -1 | sed 's/^/  /'
        printf '  ✓ сборка прошла\n'
    else
        failed+=("$name")
        printf '  ✗ ОШИБКА, последние строки лога:\n'
        tail -15 "$LOG_DIR/$name.log" | sed 's/^/    /'
        printf '  полный лог: %s\n' "$LOG_DIR/$name.log"
    fi
done

printf '\n────────────────────────────────\n'
printf 'Итого: успешно %d, ошибок %d, пропущено %d\n' "${#ok[@]}" "${#failed[@]}" "${#skipped[@]}"
[ "${#skipped[@]}" -gt 0 ] && printf 'Пропущены (без сборщика): %s\n' "${skipped[*]}"
[ "${#failed[@]}" -gt 0 ] && printf 'С ошибками: %s\n' "${failed[*]}"

if [ "${#failed[@]}" -gt 0 ]; then
    exit 1
fi

echo "Все уроки собираются."
