"""Read every commit (all branches) from the mirrored repos into data/commits.ndjson.

One line per (repo, sha). Fields:
repo, sha, on_default (bool: reachable from default branch), parents,
author_name, author_email, author_date, committer_name, committer_email,
committer_date, subject, body_trailers (Co-authored-by lines).
"""
import json
import pathlib
import subprocess
import sys

from history_dir import ROOT

REPOS = ROOT / "repos"
OUT = ROOT / "data" / "commits.ndjson"
SEP = "\x1f"
REC = "\x1e"
FMT = SEP.join(["%H", "%P", "%an", "%ae", "%aI", "%cn", "%ce", "%cI", "%s", "%(trailers:key=Co-authored-by,valueonly,separator=;)"]) + REC


def git(repo, *args):
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, check=True).stdout.decode("utf-8", "replace")


def main():
    OUT.parent.mkdir(exist_ok=True)
    total = 0
    with OUT.open("w", encoding="utf-8", newline="\n") as f:
        for repo in sorted(REPOS.iterdir()):
            name = repo.name[:-4].replace("__", "/", 1)
            try:
                default = set(git(repo, "rev-list", "HEAD").split())
            except subprocess.CalledProcessError:
                default = set()  # empty repo
            try:
                raw = git(repo, "log", "--all", "--no-renames", f"--format={FMT}")
            except subprocess.CalledProcessError:
                raw = ""
            n = 0
            for rec in raw.split(REC):
                rec = rec.strip("\n")
                if not rec:
                    continue
                p = rec.split(SEP)
                f.write(json.dumps({
                    "repo": name, "sha": p[0], "on_default": p[0] in default,
                    "parents": len(p[1].split()), "author_name": p[2], "author_email": p[3],
                    "author_date": p[4], "committer_name": p[5], "committer_email": p[6],
                    "committer_date": p[7], "subject": p[8], "co_authors": p[9],
                }, ensure_ascii=False) + "\n")
                n += 1
            total += n
            print(f"{n:6d}  {name}")
    print("TOTAL", total)


if __name__ == "__main__":
    sys.exit(main())
