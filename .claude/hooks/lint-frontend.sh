#!/bin/bash
# PostToolUse hook: runs ESLint on frontend TypeScript files after edits

FILE=$(echo "$CLAUDE_TOOL_INPUT" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('file_path', ''))
except:
    print('')
" 2>/dev/null)

# Only run for TypeScript files inside frontend/src/
if [[ "$FILE" == */frontend/src/* ]] && ([[ "$FILE" == *.ts ]] || [[ "$FILE" == *.tsx ]]); then
    SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
    FRONTEND_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)/frontend"

    echo "🔍 ESLint: checking $FILE"
    cd "$FRONTEND_DIR" && npx eslint . --ext .ts,.tsx --max-warnings 0 2>&1 | head -40
fi

exit 0
