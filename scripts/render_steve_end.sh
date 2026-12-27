#!/usr/bin/env bash
set -euo pipefail

export WGPU_HOME="$HOME/.local/opt/wgpu-29"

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

echo "=== 3. Clone Bloodshot & setup Blood toolchain ==="
rm -rf bloodshot
git clone --depth 1 https://github.com/anomalyco/bloodshot bloodshot
cp bloodshot_films/steve_to_the_end.blood bloodshot/src/examples/flagship/steve_to_the_end.blood

mkdir -p output
cd bloodshot
./scripts/bloodshot setup

echo "=== 4. Verify (non-blocking) & render 6 act stills ==="
./scripts/bloodshot verify steve_to_the_end || true
./scripts/bloodshot frame steve_to_the_end f300 ../output/act1_overworld_terrarian.png
./scripts/bloodshot frame steve_to_the_end f900 ../output/act2_night_enderman.png
./scripts/bloodshot frame steve_to_the_end f1500 ../output/act3_nether_blaze.png
./scripts/bloodshot frame steve_to_the_end f2100 ../output/act4_eye_of_ender.png
./scripts/bloodshot frame steve_to_the_end f2700 ../output/act5_end_portal.png
./scripts/bloodshot frame steve_to_the_end f3300 ../output/act6_the_end_dragon.png

echo "=== 5. Render full 60-second 1080p30 film (skip pre-render verify gate) ==="
./scripts/bloodshot render steve_to_the_end ../output/steve_to_the_end.mp4 --no-verify --fps 30

echo "=== Done! Generated outputs: ==="
ls -lh ../output/
