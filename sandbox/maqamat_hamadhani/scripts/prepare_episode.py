#!/usr/bin/env python3
"""Prepare episode assets for sandbox/maqamat_hamadhani.

Automatically converts any *.opus file in an episode directory into audio.mp3
via FFmpeg whenever audio.mp3 is missing or older than the .opus source.
"""

from __future__ import annotations

import argparse
import pathlib
import shutil
import subprocess
import sys


ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT_DIR / "episodes"


def probe_duration(media_path: pathlib.Path) -> float | None:
    if not shutil.which("ffprobe"):
        return None
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        return None
    try:
        return float(res.stdout.strip())
    except ValueError:
        return None


def prepare_episode(ep_dir: pathlib.Path, force: bool = False) -> None:
    if not ep_dir.is_dir():
        raise FileNotFoundError(f"Episode directory not found: {ep_dir}")

    mp3_path = ep_dir / "audio.mp3"
    opus_files = sorted(ep_dir.glob("*.opus"))

    if opus_files:
        opus_src = opus_files[0]
        needs_convert = (
            force
            or not mp3_path.is_file()
            or opus_src.stat().st_mtime > mp3_path.stat().st_mtime
        )
        if needs_convert:
            if not shutil.which("ffmpeg"):
                raise RuntimeError("ffmpeg is required to convert .opus to audio.mp3")
            print(f"[{ep_dir.name}] Converting {opus_src.name} -> audio.mp3 ...")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(opus_src),
                    "-c:a",
                    "libmp3lame",
                    "-q:a",
                    "2",
                    str(mp3_path),
                ],
                check=True,
            )
            print(f"[{ep_dir.name}] Created {mp3_path.name}")
        else:
            print(f"[{ep_dir.name}] audio.mp3 is up to date")
    elif mp3_path.is_file():
        print(f"[{ep_dir.name}] Using existing audio.mp3 (no .opus source)")
    else:
        print(f"[{ep_dir.name}] Warning: neither *.opus nor audio.mp3 found", file=sys.stderr)

    if mp3_path.is_file():
        dur = probe_duration(mp3_path)
        if dur is not None:
            print(
                f"[{ep_dir.name}] Audio duration: {dur:.2f}s "
                f"({int(round(dur * 24))} frames @ 24fps)"
            )


def main() -> int:
    parser = argparse.ArgumentParser(description="Prepare Maqamat Hamadhani episode audio/assets.")
    parser.add_argument("slug", nargs="?", help="Episode folder name under episodes/")
    parser.add_argument("--all", action="store_true", help="Prepare all episode folders under episodes/")
    parser.add_argument("--force", action="store_true", help="Force re-encoding .opus -> audio.mp3")
    args = parser.parse_args()

    if args.all or not args.slug:
        if not EPISODES_DIR.is_dir():
            print("No episodes/ directory found; nothing to prepare.")
            return 0
        ep_dirs = sorted(p for p in EPISODES_DIR.iterdir() if p.is_dir())
        for ep_dir in ep_dirs:
            prepare_episode(ep_dir, force=args.force)
        return 0

    prepare_episode(EPISODES_DIR / args.slug, force=args.force)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
