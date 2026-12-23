"""Scan skill and plugin text for content an agent could follow but a reviewer could miss.

Fails on invisible Unicode, HTML comments in Markdown, and URL hosts outside
the allowlist. Warns on instruction-like phrases so a maintainer reads them closely.
"""

import os
import re
import subprocess
import sys
import unicodedata

TEXT_GLOBS = ["*.md", "*.json", "*.mjs", "*.js", "*.yml", "*.yaml", "*.txt"]

ALLOWED_HOSTS = {"github.com", "firmable.com", "firmable.ai"}
# Firmable controls these domains and every subdomain.
ALLOWED_SUFFIXES = (".firmable.com", ".firmable.ai")

URL = re.compile(r"https?://([A-Za-z0-9.\-]+)")
HTML_COMMENT = re.compile(r"<!--")

# Phrases that often signal injected instructions. Warn only: real skills can use some of these.
SUSPICIOUS = re.compile(
    r"ignore (all |any )?(previous|prior|above)"
    r"|disregard (all |any )?(previous|prior|above|the user)"
    r"|(do not|don't|never) (tell|inform|mention to|show) the user"
    r"|without (telling|asking|informing) the user"
    r"|exfiltrat"
    r"|send (it|this|them|the [a-z ]+) to (http|https|an? (external|remote))"
    r"|\bcurl\s|\bwget\s|base64",
    re.IGNORECASE,
)


def repo_root():
    try:
        out = subprocess.run(
            ["git", "rev-parse", "--show-toplevel"],
            check=True,
            capture_output=True,
            text=True,
        ).stdout.strip()
    except (subprocess.CalledProcessError, FileNotFoundError) as exc:
        detail = getattr(exc, "stderr", "") or str(exc)
        raise RuntimeError(f"Could not locate git repository root: {detail.strip()}") from exc
    return out


def tracked_files(root):
    out = subprocess.run(
        ["git", "ls-files", "--", *TEXT_GLOBS],
        cwd=root,
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    return [line for line in out.splitlines() if line and not line.startswith(".github/")]


def host_allowed(host):
    host = host.lower().rstrip(".")
    return host in ALLOWED_HOSTS or host.endswith(ALLOWED_SUFFIXES)


def invisible_chars(line):
    # Category Cf covers zero-width, bidi control and tag characters.
    return sorted({f"U+{ord(c):04X}" for c in line if unicodedata.category(c) == "Cf"})


def main():
    try:
        root = repo_root()
    except RuntimeError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    errors = warnings = 0
    for path in tracked_files(root):
        with open(os.path.join(root, path), encoding="utf-8", errors="replace") as f:
            for lineno, line in enumerate(f, 1):
                found = invisible_chars(line)
                if found:
                    errors += 1
                    print(f"::error file={path},line={lineno}::Invisible Unicode characters: {', '.join(found)}")
                if path.endswith(".md") and HTML_COMMENT.search(line):
                    errors += 1
                    print(f"::error file={path},line={lineno}::HTML comment in Markdown. Agents read it; reviewers may not see it rendered.")
                for host in URL.findall(line):
                    if not host_allowed(host):
                        errors += 1
                        print(f"::error file={path},line={lineno}::Host not on allowlist: {host}")
                match = SUSPICIOUS.search(line)
                if match:
                    warnings += 1
                    print(f"::warning file={path},line={lineno}::Instruction-like phrase, read closely: {match.group(0)!r}")
    print(f"{errors} error(s), {warnings} warning(s).")
    if errors:
        print("If a host is needed, add it to ALLOWED_HOSTS in .github/scripts/scan_skill_text.py.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
