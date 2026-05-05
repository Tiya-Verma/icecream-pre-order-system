#!/bin/bash
# PreToolUse hook: blocks edits to the legacy Java tree (src/main/{model,persistence,ui}).
# Per CLAUDE.md: "Don't add new features to src/ (legacy Java). Build them in backend/."

FILE=$(echo "$CLAUDE_TOOL_INPUT" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('file_path', ''))
except:
    print('')
" 2>/dev/null)

# Match either an absolute path containing /src/main/{model,persistence,ui}/
# or a repo-relative path starting with src/main/{model,persistence,ui}/
if [[ "$FILE" == */src/main/model/* ]] \
    || [[ "$FILE" == */src/main/persistence/* ]] \
    || [[ "$FILE" == */src/main/ui/* ]] \
    || [[ "$FILE" == src/main/model/* ]] \
    || [[ "$FILE" == src/main/persistence/* ]] \
    || [[ "$FILE" == src/main/ui/* ]]; then
    echo "BLOCKED: Legacy Java tree is frozen — do not add new features to src/."
    echo "  File: $FILE"
    echo "  New backend work belongs in backend/src/main/java/com/icecreamshop/."
    echo "  If this edit is genuinely a legacy bug fix, edit the file manually."
    exit 1
fi

exit 0
