"""Where things are, for every script in this folder.

ROOT = the saved GitHub history (mirrors, push logs, commit lists). It holds private repositories,
so it lives outside this repo: `_github-history` next to it, or GITHUB_HISTORY_DIR.
"""
import os
import pathlib
import subprocess

SCRIPTS = pathlib.Path(__file__).resolve().parent
SITE = SCRIPTS.parents[1]
ROOT = pathlib.Path(os.environ.get("GITHUB_HISTORY_DIR") or SITE.parent / "_github-history").resolve()
# public CI logs must not show names of private repositories or people
PUBLIC_LOG = bool(os.environ.get("CI"))


def login():
    """The GitHub user the audit is about: whoever `gh` is logged in as."""
    return subprocess.run(["gh", "api", "user", "--jq", ".login"], capture_output=True, text=True, check=True).stdout.strip()
