#!/usr/bin/env python3
"""Send one neutral observation to one fresh Codex player seat."""

import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import tomllib


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("seat", choices=[f"blind-p{i:02}" for i in range(1, 31)])
    observation = parser.add_mutually_exclusive_group(required=True)
    observation.add_argument("--image", type=Path, help="One player-visible screenshot")
    observation.add_argument("--text", type=Path, help="UTF-8 player-visible transcript")
    parser.add_argument("--model", help="Override the model for a matched comparison")
    parser.add_argument("--effort", choices=("low", "medium", "high"), help="Override the reasoning effort")
    parser.add_argument("--dry-run", action="store_true", help="Print the selected persona and input envelope without Codex")
    args = parser.parse_args()
    role_dir = Path(__file__).resolve().parents[1] / ".codex" / "agents"
    with (role_dir / f"{args.seat}.toml").open("rb") as stream:
        role = tomllib.load(stream)

    if args.image and (not args.image.is_file() or args.image.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}):
        parser.error("--image requires a readable JPEG, PNG or WebP file")
    text = args.text.read_text(encoding="utf-8") if args.text else "Observe the attached player-visible image."
    prompt = "Player-visible observation follows.\n\n" + text
    instructions = role["developer_instructions"]
    model = args.model or role["model"]
    effort = args.effort or role["model_reasoning_effort"]
    if args.dry_run:
        print(json.dumps({"seat": args.seat, "model": model, "effort": effort, "instructions": instructions,
                          "input": prompt, "image_attached": bool(args.image)}, indent=2))
        return 0

    if os.environ.get("CODEX_CAAS_SESSION_ID") or os.environ.get("CODEX_EXEC_SERVER_REMOTE_BASE_URL"):
        parser.error("Managed Codex tools may bypass these launch settings. Run from a local terminal, or use --dry-run for the isolated prompt-only fallback.")

    with tempfile.TemporaryDirectory(prefix="blind-seat-") as workdir:
        command = [
            "codex", "-C", workdir, "-a", "never", "exec", "--ephemeral",
            "--ignore-user-config", "--ignore-rules", "--skip-git-repo-check",
            "-s", "read-only", "-m", model,
            "-c", "model_reasoning_effort=" + json.dumps(effort),
            "-c", "web_search=\"disabled\"", "-c", "agents.enabled=false",
            "-c", "skills.include_instructions=false", "-c", "skills.bundled.enabled=false",
            "-c", "developer_instructions=" + json.dumps(instructions, ensure_ascii=False),
        ]
        for feature in ("shell_tool", "apps", "plugins", "memories", "request_permissions_tool"):
            command.extend(("--disable", feature))
        if args.image:
            command.extend(("--image", os.fspath(args.image.resolve())))
        return subprocess.run([*command, "-"], input=prompt, text=True, check=False).returncode


if __name__ == "__main__":
    sys.exit(main())
