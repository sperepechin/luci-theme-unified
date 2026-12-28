#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
version=$(cat VERSION)
bash build.sh
echo "Prepared dist/Unified-UI-$version.zip; no push or release performed."
echo "After lab acceptance and review, create and push tag v$version to trigger the release workflow."
