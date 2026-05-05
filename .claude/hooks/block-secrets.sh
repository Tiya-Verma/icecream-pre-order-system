#!/bin/bash
# PreToolUse hook: blocks edits to secret/production config files

FILE=$(echo "$CLAUDE_TOOL_INPUT" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('file_path', ''))
except:
    print('')
" 2>/dev/null)

SECRET_PATTERNS=(
    ".env"
    ".env.production"
    ".env.local"
    "application-prod.properties"
    "application-prod.yml"
    "application-production"
    "secrets."
    "credentials."
)

for pattern in "${SECRET_PATTERNS[@]}"; do
    if [[ "$FILE" == *"$pattern"* ]]; then
        echo "⛔ BLOCKED: Attempted edit to secrets file: $FILE"
        echo "   If this is intentional, edit the file manually."
        exit 1
    fi
done

exit 0
