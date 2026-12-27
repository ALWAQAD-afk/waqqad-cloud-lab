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

echo "=== 5. Patch copper_relay with centered Arabic vocalized text & render ==="
ARABIC_A="$ARABIC_A" ARABIC_B="$ARABIC_B" python3 - << 'EOF'
import os
p = "src/examples/flagship/copper_relay.blood"
s = open(p, "r", encoding="utf-8").read()
a = os.environ["ARABIC_A"]
b = os.environ["ARABIC_B"]

# Replace labels with centered Arabic text at safe coordinates (stage is 960x540)
old_draw = '''            let label = bloodshot.TextSpec { y: Y + 62.0, size_pt: 18.0, face: ui.FACE_MEDIUM, ink: PAPER }
            bloodshot.draw_text_spec(mut v, mut stage, "a", "Send", bloodshot.TextSpec { x: A - r.send_w * 0.5, ..label })
            bloodshot.draw_text_spec(mut v, mut stage, "b", "Receive", bloodshot.TextSpec { x: B - r.receive_w * 0.5, ..label })'''

new_draw = f'''            let label_a = bloodshot.TextSpec {{ y: 120.0, size_pt: 28.0, face: ui.FACE_MEDIUM, ink: PAPER }}
            let label_b = bloodshot.TextSpec {{ y: 400.0, size_pt: 24.0, face: ui.FACE_MEDIUM, ink: WARM }}
            bloodshot.draw_text_spec(mut v, mut stage, "a", "{a}", bloodshot.TextSpec {{ x: 480.0 - r.send_w * 0.5, ..label_a }})
            bloodshot.draw_text_spec(mut v, mut stage, "b", "{b}", bloodshot.TextSpec {{ x: 480.0 - r.receive_w * 0.5, ..label_b }})'''

assert old_draw in s, "old_draw not found"
s = s.replace(old_draw, new_draw)

old_rig = '''            send_w: bloodshot.exact_advance("Send", 18.0, ui.FACE_MEDIUM)
            receive_w: bloodshot.exact_advance("Receive", 18.0, ui.FACE_MEDIUM)'''

new_rig = f'''            send_w: bloodshot.exact_advance("{a}", 28.0, ui.FACE_MEDIUM)
            receive_w: bloodshot.exact_advance("{b}", 24.0, ui.FACE_MEDIUM)'''

assert old_rig in s, "old_rig not found"
s = s.replace(old_rig, new_rig)

open(p, "w", encoding="utf-8").write(s)
EOF

./scripts/bloodshot verify copper_relay
./scripts/bloodshot frame copper_relay f90 ../output/arabic_test_f90.png
./scripts/bloodshot render copper_relay ../output/arabic_test.mp4

echo "=== Done! Generated outputs: ==="
ls -lh ../output/
