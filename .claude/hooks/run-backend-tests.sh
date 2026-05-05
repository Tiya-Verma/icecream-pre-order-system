#!/bin/bash
# PostToolUse hook: runs the closest matching JUnit test after a backend Java edit.
# Mirrors lint-frontend.sh — best-effort, never blocks the edit (always exit 0).

FILE=$(echo "$CLAUDE_TOOL_INPUT" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('file_path', ''))
except:
    print('')
" 2>/dev/null)

# Only act on backend Java sources (not tests themselves — those run on full suite).
if [[ "$FILE" != */backend/src/main/java/* || "$FILE" != *.java ]]; then
    exit 0
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)/backend"

# Derive the corresponding test class name: Foo.java -> FooTest
BASENAME="$(basename "$FILE" .java)"
TEST_CLASS="${BASENAME}Test"

# Skip if no matching test exists (avoids the noisy "No tests were executed" failure).
if ! find "$BACKEND_DIR/src/test" -type f -name "${TEST_CLASS}.java" 2>/dev/null | grep -q .; then
    exit 0
fi

echo "JUnit: running $TEST_CLASS for $BASENAME.java"
cd "$BACKEND_DIR" && ./mvnw -q test -Dtest="$TEST_CLASS" 2>&1 | tail -25

exit 0
