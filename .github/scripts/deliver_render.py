#!/usr/bin/env python3
"""3-Tier Cloud Render Delivery for Waqqad Cloud Lab.

Tier 2 (uploaded first so a direct download link is ready for Telegram):
  - Rolling GitHub Release tagged `latest-renders` (replaces existing asset of same name).
Tier 1 (Primary):
  - Telegram Bot delivery:
      * <= 49 MB: Fast Telegram HTTP Bot API `sendVideo` with `supports_streaming=true`
        and video dimensions/duration from `ffprobe`.
      * > 49 MB (up to 2000 MB): MTProto upload via `Telethon` using the same
        `TELEGRAM_BOT_TOKEN` + `TELEGRAM_API_ID` + `TELEGRAM_API_HASH` (no user login),
        with `DocumentAttributeVideo(supports_streaming=True)`.
      * Fallback: If Telethon credentials are missing or upload > 2000 MB, sends a clean
        `sendMessage` with the direct GitHub Release URL.
  - Skips cleanly without failing if TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is unset.
Tier 3 (Second Backup):
  - Handled by `actions/upload-artifact@v4` in the calling workflow.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import pathlib
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

RELEASE_TAG = "latest-renders"
TELEGRAM_BOT_API_MAX_BYTES = 49 * 1024 * 1024  # 49 MB safe HTTP Bot API threshold
TELEGRAM_MTPROTO_MAX_BYTES = 2000 * 1024 * 1024  # 2000 MB Telethon MTProto limit


def sanitize_secrets(text: str, secrets: list[str]) -> str:
    cleaned = text
    for secret in secrets:
        if secret:
            cleaned = cleaned.replace(secret, "***")
    return cleaned


def probe_video_metadata(mp4_path: pathlib.Path) -> tuple[int, int, int]:
    """Return (width, height, duration_seconds) via ffprobe, with safe defaults."""
    try:
        res = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=width,height",
                "-show_entries",
                "format=duration",
                "-of",
                "json",
                str(mp4_path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        info = json.loads(res.stdout)
        streams = info.get("streams") or []
        width = int(streams[0].get("width", 1920)) if streams else 1920
        height = int(streams[0].get("height", 1080)) if streams else 1080
        raw_dur = (info.get("format") or {}).get("duration", 0)
        duration = max(0, int(round(float(raw_dur))))
        return width, height, duration
    except Exception as exc:
        print(f"Notice: ffprobe metadata fallback used ({exc})")
        return 1920, 1080, 0


def github_api_request(
    method: str,
    url: str,
    token: str,
    payload: dict | None = None,
) -> tuple[int, dict | None]:
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "waqqad-cloud-lab-deliver",
    }
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode("utf-8").strip()
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        if exc.code == 404:
            return 404, None
        print(f"GitHub API error ({exc.code}) on {method} {url}: {body}", file=sys.stderr)
        raise


def ensure_rolling_release(repo: str, token: str) -> dict:
    tag_url = f"https://api.github.com/repos/{repo}/releases/tags/{RELEASE_TAG}"
    status, release = github_api_request("GET", tag_url, token)
    if status == 200 and release is not None:
        return release

    print(f"Creating rolling GitHub Release '{RELEASE_TAG}'...")
    create_url = f"https://api.github.com/repos/{repo}/releases"
    _, release = github_api_request(
        "POST",
        create_url,
        token,
        payload={
            "tag_name": RELEASE_TAG,
            "name": "Latest Cloud Renders",
            "body": (
                "Rolling uncompressed MP4 renders generated automatically by "
                "Waqqad Cloud Lab (GitHub Actions)."
            ),
            "draft": False,
            "prerelease": False,
        },
    )
    if release is None:
        raise RuntimeError("Failed to create rolling GitHub Release.")
    return release


def upload_to_github_release(
    mp4_path: pathlib.Path,
    asset_name: str,
    repo: str,
    token: str,
) -> str:
    release = ensure_rolling_release(repo, token)
    release_id = release["id"]

    # Delete existing asset with the same name so direct download URL stays fresh
    for asset in release.get("assets", []):
        if asset.get("name") == asset_name:
            asset_id = asset["id"]
            print(f"Replacing existing release asset '{asset_name}' (id={asset_id})...")
            delete_url = f"https://api.github.com/repos/{repo}/releases/assets/{asset_id}"
            github_api_request("DELETE", delete_url, token)

    encoded_name = urllib.parse.quote(asset_name)
    upload_url = (
        f"https://uploads.github.com/repos/{repo}/releases/{release_id}"
        f"/assets?name={encoded_name}"
    )
    print(f"Uploading '{asset_name}' to GitHub Release '{RELEASE_TAG}'...")

    result = subprocess.run(
        [
            "curl",
            "-fsS",
            "-X",
            "POST",
            "-H",
            f"Authorization: Bearer {token}",
            "-H",
            "Accept: application/vnd.github+json",
            "-H",
            "X-GitHub-Api-Version: 2022-11-28",
            "-H",
            "Content-Type: video/mp4",
            "--data-binary",
            f"@{mp4_path}",
            upload_url,
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        print(f"Release upload failed: {result.stderr}", file=sys.stderr)
        sys.exit(result.returncode)

    uploaded = json.loads(result.stdout)
    download_url = uploaded.get(
        "browser_download_url",
        f"https://github.com/{repo}/releases/download/{RELEASE_TAG}/{encoded_name}",
    )
    print(f"Tier 2 (GitHub Release) ready: {download_url}")
    return download_url


def send_telegram_message(bot_token: str, chat_id: str, text: str) -> None:
    api_url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    result = subprocess.run(
        [
            "curl",
            "-fsS",
            "-X",
            "POST",
            api_url,
            "-d",
            f"chat_id={chat_id}",
            "--data-urlencode",
            f"text={text}",
            "-d",
            "disable_web_page_preview=false",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        err = sanitize_secrets(result.stderr, [bot_token])
        print(f"Warning: Telegram sendMessage failed (continuing): {err}", file=sys.stderr)
        return
    print("Tier 1 (Telegram sendMessage) delivered successfully.")


def ensure_telethon_installed() -> bool:
    try:
        import telethon  # noqa: F401
        return True
    except ImportError:
        pass

    print("Installing telethon on demand for >49 MB MTProto upload...")
    for cmd in (
        ["uv", "pip", "install", "--system", "--no-cache", "--quiet", "telethon"],
        [sys.executable, "-m", "pip", "install", "--quiet", "--no-cache-dir", "telethon"],
    ):
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode == 0:
            return True
    return False


async def _telethon_send_video(
    api_id: int,
    api_hash: str,
    bot_token: str,
    chat_id: str,
    mp4_path: pathlib.Path,
    caption: str,
    width: int,
    height: int,
    duration: int,
) -> None:
    from telethon import TelegramClient
    from telethon.sessions import MemorySession
    from telethon.tl.types import DocumentAttributeVideo

    target: int | str
    try:
        target = int(chat_id)
    except ValueError:
        target = chat_id

    client = TelegramClient(MemorySession(), api_id, api_hash)
    await client.start(bot_token=bot_token)
    try:
        attrs = [
            DocumentAttributeVideo(
                duration=duration,
                w=width,
                h=height,
                supports_streaming=True,
            )
        ]
        await client.send_file(
            target,
            str(mp4_path),
            caption=caption,
            supports_streaming=True,
            attributes=attrs,
        )
    finally:
        await client.disconnect()


def deliver_to_telegram(
    mp4_path: pathlib.Path,
    project_name: str,
    title: str,
    short_sha: str,
    release_url: str,
) -> None:
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    api_id_raw = os.environ.get("TELEGRAM_API_ID", "").strip()
    api_hash = os.environ.get("TELEGRAM_API_HASH", "").strip()

    if not bot_token or not chat_id:
        print(
            "Notice: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set — "
            "skipping Tier 1 (Telegram) delivery cleanly."
        )
        return

    file_size = mp4_path.stat().st_size
    size_mb = file_size / (1024 * 1024)
    width, height, duration = probe_video_metadata(mp4_path)

    caption = (
        f"🎬 Waqqad Cloud Lab — Render Ready\n"
        f"• Project: {project_name}\n"
        f"• Output: {title}\n"
        f"• Size: {size_mb:.2f} MB\n"
        f"• Commit: {short_sha}\n"
        f"• Direct MP4: {release_url}"
    )

    # Path A: <= 49 MB — fast Telegram HTTP Bot API sendVideo
    if file_size <= TELEGRAM_BOT_API_MAX_BYTES:
        print(
            f"Sending MP4 ({size_mb:.2f} MB <= 49 MB, {width}x{height}, {duration}s) "
            "to Telegram via HTTP Bot API sendVideo..."
        )
        api_url = f"https://api.telegram.org/bot{bot_token}/sendVideo"
        cmd = [
            "curl",
            "-fsS",
            "-X",
            "POST",
            api_url,
            "-F",
            f"chat_id={chat_id}",
            "-F",
            f"video=@{mp4_path}",
            "-F",
            f"caption={caption}",
            "-F",
            "supports_streaming=true",
            "-F",
            f"width={width}",
            "-F",
            f"height={height}",
        ]
        if duration > 0:
            cmd.extend(["-F", f"duration={duration}"])

        result = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if result.returncode != 0:
            err = sanitize_secrets(result.stderr, [bot_token])
            print(f"Warning: Telegram sendVideo failed (continuing): {err}", file=sys.stderr)
            return
        print("Tier 1 (Telegram HTTP sendVideo) delivered successfully.")
        return

    # Path B: > 49 MB up to 2000 MB — MTProto upload via Telethon using bot token
    if file_size <= TELEGRAM_MTPROTO_MAX_BYTES and api_id_raw and api_hash:
        try:
            api_id = int(api_id_raw)
        except ValueError:
            print(
                "Notice: TELEGRAM_API_ID is not a valid integer — "
                "falling back to sendMessage with GitHub Release link."
            )
            send_telegram_message(bot_token, chat_id, caption)
            return

        if not ensure_telethon_installed():
            print(
                "Warning: Could not install telethon — "
                "falling back to sendMessage with GitHub Release link."
            )
            send_telegram_message(bot_token, chat_id, caption)
            return

        print(
            f"Uploading large MP4 ({size_mb:.2f} MB > 49 MB, {width}x{height}, {duration}s) "
            "to Telegram via Telethon MTProto (up to 2 GB)..."
        )
        try:
            asyncio.run(
                _telethon_send_video(
                    api_id=api_id,
                    api_hash=api_hash,
                    bot_token=bot_token,
                    chat_id=chat_id,
                    mp4_path=mp4_path,
                    caption=caption,
                    width=width,
                    height=height,
                    duration=duration,
                )
            )
            print("Tier 1 (Telegram Telethon MTProto) delivered successfully.")
            return
        except Exception as exc:
            err = sanitize_secrets(str(exc), [bot_token, api_hash])
            print(
                f"Warning: Telethon upload failed ({err}) — "
                "falling back to sendMessage with GitHub Release link.",
                file=sys.stderr,
            )
            send_telegram_message(bot_token, chat_id, caption)
            return

    # Path C: > 49 MB without Telethon credentials (or > 2000 MB) — send Release link
    print(
        f"MP4 is {size_mb:.2f} MB (> 49 MB) and Telethon API credentials are not configured "
        "(or file exceeds 2 GB) — sending direct GitHub Release link via sendMessage..."
    )
    send_telegram_message(bot_token, chat_id, caption)


def main() -> None:
    parser = argparse.ArgumentParser(description="Deliver rendered MP4 via GitHub Releases + Telegram.")
    parser.add_argument("--mp4", required=True, help="Path to rendered MP4 file")
    parser.add_argument("--asset-name", required=True, help="Filename for GitHub Release asset")
    parser.add_argument("--project-name", required=True, help="Project directory name")
    parser.add_argument("--title", required=True, help="Composition or Scene display title")
    args = parser.parse_args()

    mp4_path = pathlib.Path(args.mp4)
    if not mp4_path.is_file():
        print(f"Error: MP4 file not found at {mp4_path}", file=sys.stderr)
        sys.exit(1)

    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    sha = os.environ.get("GITHUB_SHA", "local").strip()[:7]

    if not repo or not token:
        print("Error: GITHUB_REPOSITORY and GITHUB_TOKEN must be set.", file=sys.stderr)
        sys.exit(1)

    # Tier 2 first: upload to GitHub Releases so we have the direct URL for Telegram
    release_url = upload_to_github_release(mp4_path, args.asset_name, repo, token)

    # Export release_url for downstream GitHub Actions steps if needed
    github_output = os.environ.get("GITHUB_OUTPUT")
    if github_output:
        with open(github_output, "a", encoding="utf-8") as fh:
            fh.write(f"release_url={release_url}\n")

    # Tier 1: Telegram Bot delivery (<= 49 MB HTTP Bot API, > 49 MB Telethon MTProto up to 2 GB)
    deliver_to_telegram(mp4_path, args.project_name, args.title, sha, release_url)


if __name__ == "__main__":
    main()
