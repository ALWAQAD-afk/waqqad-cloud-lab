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
mkdir -p output
cd bloodshot
./scripts/bloodshot setup

echo "=== 4. Build & verify celadon (3D OpenPBR path-traced flagship) ==="
/usr/bin/time -f "BUILD_VERIFY_TIME=%es" ./scripts/bloodshot verify celadon || true
./scripts/bloodshot build celadon

echo "=== 5. Benchmark single still frame f57 (default 1080p quality) ==="
T0=$(date +%s)
./target/celadon --still ../output/celadon_f57_1080p_default.png --at f57
T1=$(date +%s)
STILL_DEFAULT_S=$((T1 - T0))
echo "BENCH_STILL_1080P_DEFAULT_SEC=$STILL_DEFAULT_S"

echo "=== 6. Benchmark single still frame f57 (SPP=16, 960x540) ==="
T2=$(date +%s)
BLOODSHOT_SPP=16 ./target/celadon --size 960x540 --scale 1 --still ../output/celadon_f57_540p_spp16.png --at f57
T3=$(date +%s)
STILL_FAST_S=$((T3 - T2))
echo "BENCH_STILL_540P_SPP16_SEC=$STILL_FAST_S"

echo "=== 7. Render 2s celadon MP4 (auto-pick quality based on frame speed) ==="
T4=$(date +%s)
if [ "$STILL_DEFAULT_S" -le 5 ]; then
  echo "Default 1080p still was fast (${STILL_DEFAULT_S}s) -> rendering full 1080p60 default!"
  ./scripts/bloodshot render celadon ../output/celadon.mp4 --no-verify --timeout 480
elif [ "$STILL_FAST_S" -le 5 ]; then
  echo "Default still took ${STILL_DEFAULT_S}s; fast 540p SPP=16 took ${STILL_FAST_S}s -> rendering 540p30 SPP=16!"
  BLOODSHOT_SPP=16 ./scripts/bloodshot render celadon ../output/celadon_540p30_spp16.mp4 --size 960x540 --scale 1 --fps 30 --no-verify --timeout 480
else
  echo "CPU path tracing is heavy (${STILL_FAST_S}s/frame at 540p SPP=16) -> rendering 540p24 SPP=8 preview!"
  BLOODSHOT_SPP=8 ./scripts/bloodshot render celadon ../output/celadon_540p24_spp8.mp4 --size 960x540 --scale 1 --fps 24 --no-verify --timeout 480
fi
T5=$(date +%s)
echo "BENCH_VIDEO_RENDER_SEC=$((T5 - T4))"

echo "=== Done! Generated outputs: ==="
ls -lh ../output/
