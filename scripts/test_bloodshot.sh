#!/usr/bin/env bash
set -euo pipefail

ARABIC_A="${ARABIC_A:-المَقَامَةُ الصَّنْعَانِيَّةُ}"
ARABIC_B="${ARABIC_B:-حَكَى الحَارِثُ بْنُ هَمَّامٍ}"
export WGPU_HOME="$HOME/.local/opt/wgpu-29"

echo "=== Environment ==="
echo "HOME=$HOME"
echo "WGPU_HOME=$WGPU_HOME"

echo "=== 1. Install Arch dependencies ==="
pacman -Syu --noconfirm --needed \
  git curl unzip jq python clang shaderc ffmpeg \
  mesa vulkan-swrast vulkan-headers util-linux \
  wayland libxcb libxkbcommon fontconfig harfbuzz freetype2 fribidi \
  icu glu cairo libpng libexif zlib \
  noto-fonts ttf-dejavu ttf-liberation
fc-cache -f

echo "=== 2. Install wgpu-native v29.0.1.1 ==="
mkdir -p "$WGPU_HOME"
curl -fsSL --retry 3 -o /tmp/wgpu.zip \
  https://github.com/gfx-rs/wgpu-native/releases/download/v29.0.1.1/wgpu-linux-x86_64-release.zip
unzip -qo /tmp/wgpu.zip 'include/webgpu/*' 'lib/*' -d "$WGPU_HOME"
ls -la "$WGPU_HOME/lib"

echo "=== 3. Clone Bloodshot & setup Blood toolchain ==="
rm -rf bloodshot
git clone --depth 1 https://github.com/anomalyco/bloodshot bloodshot
mkdir -p output
cd bloodshot
./scripts/bloodshot setup

echo "=== 4. Verify & render original copper_relay ==="
./scripts/bloodshot verify copper_relay
./scripts/bloodshot frame copper_relay f90 ../output/copper_relay_f90.png
./scripts/bloodshot render copper_relay ../output/copper_relay.mp4

echo "=== 5. Patch copper_relay with Arabic vocalized text & render ==="
ARABIC_A="$ARABIC_A" ARABIC_B="$ARABIC_B" python3 - << 'EOF'
import os
p = "src/examples/flagship/copper_relay.blood"
s = open(p, "r", encoding="utf-8").read()
a = os.environ["ARABIC_A"]
b = os.environ["ARABIC_B"]
s = s.replace('"Send"', f'"{a}"').replace('"Receive"', f'"{b}"')
open(p, "w", encoding="utf-8").write(s)
EOF

./scripts/bloodshot verify copper_relay || true
./scripts/bloodshot frame copper_relay f90 ../output/arabic_test_f90.png
./scripts/bloodshot render copper_relay ../output/arabic_test.mp4

echo "=== Done! Generated outputs: ==="
ls -lh ../output/
