"""Fetch commits that no longer sit on any branch (lost by force-push or branch delete).

Reads api/activity/*.ndjson, finds every before/after SHA the local mirror lacks,
and fetches it from GitHub into refs/orphans/<sha>. Writes data/orphans.tsv.
"""
import json
import pathlib
import subprocess

from history_dir import ROOT

ZERO = "0" * 40


def has(repo, sha):
    return subprocess.run(["git", "-C", str(repo), "cat-file", "-e", f"{sha}^{{commit}}"], capture_output=True).returncode == 0


def main():
    rows = []
    for f in sorted((ROOT / "api/activity").glob("*.ndjson")):
        repo = ROOT / "repos" / (f.stem + ".git")
        name = f.stem.replace("__", "/", 1)
        for l in f.read_text("utf-8").splitlines():
            a = json.loads(l)
            for sha in (a.get("before"), a.get("after")):
                if not sha or sha == ZERO or has(repo, sha):
                    continue
                r = subprocess.run(["git", "-C", str(repo), "fetch", "-q", "--filter=blob:none", "origin", f"+{sha}:refs/orphans/{sha}"], capture_output=True)
                ok = r.returncode == 0 and has(repo, sha)
                rows.append((name, sha, a["activity_type"], a["ref"], a["timestamp"], "ok" if ok else "FAIL " + r.stderr.decode(errors="replace").strip()[:120]))
                print(*rows[-1], sep="\t")
    with (ROOT / "data/orphans.tsv").open("w", encoding="utf-8", newline="\n") as out:
        for row in rows:
            out.write("\t".join(row) + "\n")
    print("fetched", sum(r[5] == "ok" for r in rows), "failed", sum(r[5] != "ok" for r in rows))


if __name__ == "__main__":
    main()
