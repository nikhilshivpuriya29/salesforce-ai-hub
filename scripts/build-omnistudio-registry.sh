#!/bin/bash
#
# Builds the OmniStudio Component Registry for your Salesforce repository.
# Scans all OmniStudio metadata files and writes the registry JSON.
#
# Usage:
#   ./scripts/build-omnistudio-registry.sh [repo-path] [--output path]
#
# Requirements: Node.js >= 18, npm dependencies installed

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
REPO_PATH="${1:-$(pwd)}"

echo "OmniStudio Registry Builder"
echo "==========================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed. Please install Node.js >= 18."
    exit 1
fi

NODE_VERSION=$(node --version | grep -oP '\d+' | head -1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "ERROR: Node.js >= 18 is required. Found: $(node --version)"
    exit 1
fi

echo "  Node.js:    $(node --version)"

# Check node_modules
if [ ! -d "$PROJECT_ROOT/node_modules" ]; then
    echo "  Installing dependencies..."
    (cd "$PROJECT_ROOT" && npm install)
fi

echo "  Repository: $REPO_PATH"
echo ""

# Run the scanner
COMPILED_ENTRY="$PROJECT_ROOT/dist/omnistudio/cli/build-registry.js"
SOURCE_ENTRY="$PROJECT_ROOT/src/omnistudio/cli/build-registry.ts"

if [ -f "$COMPILED_ENTRY" ]; then
    echo "Using compiled build..."
    node "$COMPILED_ENTRY" --repo-path "$REPO_PATH" "${@:2}"
else
    echo "Using tsx (TypeScript)..."
    npx --yes tsx "$SOURCE_ENTRY" --repo-path "$REPO_PATH" "${@:2}"
fi

EXIT_CODE=$?
if [ $EXIT_CODE -eq 0 ]; then
    echo ""
    echo "Registry build completed successfully."
else
    echo ""
    echo "Registry build FAILED."
fi

exit $EXIT_CODE
