#!/usr/bin/env bash
set -euo pipefail

# Delegates to the 60-second Steve To The End Bloodshot film runner so the
# existing .github/workflows/test-bloodshot.yml workflow renders & uploads it directly.
exec bash scripts/render_steve_end.sh
