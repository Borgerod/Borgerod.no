"""Write data/ever_default.tsv: every (repo, sha) that was ever on the default branch.

= reachable from the current default branch, or from any SHA pushed to it
(push, force_push, pr_merge events in api/activity).
"""
import json
import pathlib
import subprocess

from history_dir import ROOT

ZERO = "0" * 40
repos = {json.loads(l)["full_name"]: json.loads(l) for l in (ROOT / "api/repos.ndjson").read_text("utf-8").splitlines()}

with (ROOT / "data/ever_default.tsv").open("w", encoding="utf-8", newline="\n") as out:
    for name, meta in sorted(repos.items()):
        git = ROOT / "repos" / (name.replace("/", "__", 1) + ".git")
        ref = "refs/heads/" + meta["default_branch"]
        tips = set()
        act = ROOT / "api/activity" / (name.replace("/", "__", 1) + ".ndjson")
        for l in act.read_text("utf-8").splitlines():
            a = json.loads(l)
            if a["ref"] == ref:
                tips |= {s for s in (a["before"], a["after"]) if s and s != ZERO}
        r = subprocess.run(["git", "-C", str(git), "rev-list", "--stdin", "HEAD"], input="\n".join(tips) + "\n", capture_output=True, text=True)
        for sha in r.stdout.split():
            out.write(f"{name}\t{sha}\n")
