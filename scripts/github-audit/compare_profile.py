"""Compare GitHub's own per-day, per-repo commit counts (api/profile_timeline_window.json,
scraped from the owner's profile page) with commits rebuilt from the local mirrors."""
import collections
import json
import pathlib
import re
import sys

import reconcile

from history_dir import ROOT

repos = [json.loads(l)["full_name"] for l in (ROOT / "api/repos.ndjson").read_text("utf-8").splitlines()]


def full(name):
    if name.endswith("..."):
        hits = [r for r in repos if r.startswith(name[:-3])]
        assert len(hits) == 1, name
        return hits[0]
    return name


def github_counts():
    tl = json.loads((ROOT / "api/profile_timeline_window.json").read_text("utf-8"))["timeline"]
    out = {}
    for day, items in tl.items():
        for it in items:
            m = re.match(r"Created (\d+) commits? in", it)
            if m:
                c = {full(x[1]): int(x[2]) for x in re.finditer(r"([\w.-]+/[\w.-]+(?:\.\.\.)?) (\d+) commits?", it)}
                assert sum(c.values()) == int(m[1]), day
                out[day] = c
    return out


def main(mode="commit"):
    gh = github_counts()
    cm = reconcile.counted_commits(mode)
    rows = []
    for day in sorted(set(gh) | {d for d in cm if "2025-12-14" <= d <= "2026-12-15"}):
        mine = collections.Counter(c["repo"] for c in cm.get(day, []))
        for repo in sorted(set(gh.get(day, {})) | set(mine)):
            g, m = gh.get(day, {}).get(repo, 0), mine.get(repo, 0)
            if g != m:
                rows.append((day, repo, g, m))
    print("github commits", sum(sum(v.values()) for v in gh.values()), "| mismatched day/repo pairs", len(rows))
    for r in rows:
        print(*r, sep="\t")


if __name__ == "__main__":
    main(*sys.argv[1:])
