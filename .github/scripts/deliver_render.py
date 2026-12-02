#!/usr/bin/env python3
"""3-Tier Cloud Render Delivery for Waqqad Cloud Lab.

Tier 2 (uploaded first so a direct download link is ready for Telegram):
  - Rolling GitHub Release tagged `latest-renders` (replaces existing asset of same name).
Tier 1 (Primary):
  - Telegram Bot API: `sendVideo` if <= 49 MB, or `sendMessage` with direct Release link if > 49 MB.
  - Skips cleanly without failing if TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is unset.
Tier 3 (Second Backup):
  - Handled by `actions/upload-artifact@v4` in the calling workflow.
"""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

RELEASE_TAG = "latest-renders"
TELEGRAM_MAX_BYTES = 49 * 1024 * 1024  # 49 MB safe threshold for Bot API sendVideo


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


def deliver_to_telegram(
    mp4_path: pathlib.Path,
    project_name: str,
    title: str,
    short_sha: str,
    release_url: str,
) -> None:
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()

    if not bot_token or not chat_id:
        print(
            "Notice: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set — "
            "skipping Tier 1 (Telegram) delivery cleanly."
        )
        return

    file_size = mp4_path.stat().st_size
    size_mb = file_size / (1024 * 1024)

    caption = (
        f"🎬 Waqqad Cloud Lab — Render Ready\n"
        f"• Project: {project_name}\n"
        f"• Output: {title}\n"
        f"• Size: {size_mb:.2f} MB\n"
        f"• Commit: {short_sha}\n"
        f"• Direct MP4: {release_url}"
    )

    if file_size <= TELEGRAM_MAX_BYTES:
        print(f"Sending MP4 ({size_mb:.2f} MB <= 49 MB) to Telegram via sendVideo...")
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
        ]
    else:
        print(
            f"MP4 is {size_mb:.2f} MB (> 49 MB) — sending direct GitHub Release link "
            "to Telegram via sendMessage..."
        )
        api_url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
        cmd = [
            "curl",
            "-fsS",
            "-X",
            "POST",
            api_url,
            "-d",
            f"chat_id={chat_id}",
            "--data-urlencode",
            f"text={caption}",
            "-d",
            "disable_web_page_preview=false",
        ]

    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        # Never echo bot_token in logs
        sanitized_err = result.stderr.replace(bot_token, "***")
        print(f"Warning: Telegram delivery failed (continuing): {sanitized_err}", file=sys.stderr)
        return

    print("Tier 1 (Telegram) delivered successfully.")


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

    # Tier 1: Telegram Bot delivery (direct video <= 49 MB, else Release link)
    deliver_to_telegram(mp4_path, args.project_name, args.title, sha, release_url)


if __name__ == "__main__":
    main()
