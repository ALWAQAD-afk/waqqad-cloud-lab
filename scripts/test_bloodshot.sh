#!/usr/bin/env bash
set -euo pipefail

# Delegates to the 3D path-traced Celadon benchmark & render script.
exec bash scripts/render_celadon.sh
