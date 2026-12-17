"""Pin every SHA named in api/activity (push before/after) as refs/orphans/<sha>,
so `git log --all` also reads commits that were force-pushed away or sat on deleted
branches. Missing objects are fetched from GitHub first. Writes data/orphans.tsv."""
import json
import pathlib
import subprocess

from history_dir import ROOT

ZERO = "0" * 40
rows = []
for f in sorted((ROOT / "api/activity").glob("*.ndjson")):
    git = ROOT / "repos" / (f.stem + ".git")
    name = f.stem.replace("__", "/", 1)
    shas = set()
    for l in f.read_text("utf-8").splitlines():
        a = json.loads(l)
        shas |= {s for s in (a.get("before"), a.get("after")) if s and s != ZERO}
    if not shas:
        continue
    reach = set(subprocess.run(["git", "-C", str(git), "rev-list", "--all"], capture_output=True, text=True).stdout.split())
    loose = sorted(shas - reach)
    if not loose:
        continue
    chk = subprocess.run(["git", "-C", str(git), "cat-file", "--batch-check"], input="\n".join(loose) + "\n", capture_output=True, text=True).stdout.splitlines()
    missing = [l.split()[0] for l in chk if l.endswith("missing")]
    for sha in missing:
        subprocess.run(["git", "-C", str(git), "fetch", "-q", "--filter=blob:none", "origin", sha], capture_output=True)
    chk = subprocess.run(["git", "-C", str(git), "cat-file", "--batch-check"], input="\n".join(loose) + "\n", capture_output=True, text=True).stdout.splitlines()
    ok = [l.split()[0] for l in chk if " commit " in l]
    bad = [l.split()[0] for l in chk if " commit " not in l]
    subprocess.run(["git", "-C", str(git), "update-ref", "--stdin"], input="".join(f"update refs/orphans/{s} {s}\n" for s in ok).encode(), check=True)
    rows += [(name, s, "pinned") for s in ok] + [(name, s, "UNAVAILABLE") for s in bad]
    print(f"{name}: pinned={len(ok)} fetched={len(missing)} unavailable={len(bad)}")
with (ROOT / "data/orphans.tsv").open("w", encoding="utf-8", newline="\n") as out:
    out.writelines("\t".join(r) + "\n" for r in rows)
print("TOTAL pinned", sum(r[2] == "pinned" for r in rows), "unavailable", sum(r[2] != "pinned" for r in rows))
