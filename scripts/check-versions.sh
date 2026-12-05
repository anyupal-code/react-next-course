#!/usr/bin/env bash
#
# Проверяет, что ключевые зависимости одинаковых версий во всех уроках.
# Запуск: ./scripts/check-versions.sh
#
# Сравниваются и объявленные версии (package.json), и фактически установленные
# (node_modules). Если в уроке нет node_modules — проверяется только package.json.
#
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

python3 - "$ROOT" <<'PY'
import json, os, sys
from collections import defaultdict

root = sys.argv[1]
packages = ['react', 'react-dom', 'next', 'vite', '@vitejs/plugin-react', 'typescript']

declared = defaultdict(dict)   # package -> {lesson: version}
installed = defaultdict(dict)

for name in sorted(os.listdir(root)):
    if not name.startswith('lesson-'):
        continue
    pkg_path = os.path.join(root, name, 'package.json')
    if not os.path.exists(pkg_path):
        continue

    with open(pkg_path, encoding='utf-8') as f:
        data = json.load(f)
    deps = {**data.get('dependencies', {}), **data.get('devDependencies', {})}

    for pkg in packages:
        if pkg in deps:
            declared[pkg][name] = deps[pkg]
            mod = os.path.join(root, name, 'node_modules', pkg, 'package.json')
            if os.path.exists(mod):
                with open(mod, encoding='utf-8') as f:
                    installed[pkg][name] = json.load(f).get('version', '?')

problems = 0
print('Пакет                 версия в package.json        урок/версия\n' + '-' * 78)

for pkg in packages:
    lessons = declared.get(pkg, {})
    if not lessons:
        continue

    # сравниваем установленные версии, если они есть; иначе объявленные
    src = installed.get(pkg) or lessons
    unique = sorted(set(src.values()))

    if len(unique) == 1:
        first = next(iter(src))
        print(f'{pkg:<21} {lessons[first]:<27} {len(src)} уроков: {unique[0]} ✓')
    else:
        problems += 1
        print(f'{pkg:<21} РАСХОЖДЕНИЕ:')
        for lesson, version in sorted(src.items()):
            print(f'{"":21}   {lesson:<30} {version}')

print()
if problems:
    print(f'Найдено расхождений: {problems}. Выровняйте версии перед публикацией.')
    sys.exit(1)

print('Все версии выровнены.')
PY
