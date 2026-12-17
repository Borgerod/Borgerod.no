"""Rebuild GitHub's contribution calendar from the saved data and compare day by day.

Usage: python scripts/reconcile.py [calendar json] [tz mode]
tz mode: "commit" (day from commit's own timezone offset) or "oslo".
"""
import collections
import datetime as dt
import json
import pathlib
import sys
from zoneinfo import ZoneInfo

from history_dir import ROOT, login

OSLO = ZoneInfo("Europe/Oslo")
LOGIN = login().lower()

my_emails = {l.split("\t")[0].lower() for l in (ROOT / "data/email_to_login.tsv").read_text("utf-8").splitlines() if "\t" in l
             if l.split("\t")[1].lower() == LOGIN}
repos = {json.loads(l)["full_name"]: json.loads(l) for l in (ROOT / "api/repos.ndjson").read_text("utf-8").splitlines()}


def day(iso, mode):
    t = dt.datetime.fromisoformat(iso)
    return (t if mode == "commit" else t.astimezone(dt.timezone.utc) if mode == "utc" else t.astimezone(OSLO)).date().isoformat()


def mine(c):
    if c["author_email"].lower() in my_emails:
        return "author"
    if any(e.lower() in c["co_authors"].lower() for e in my_emails):
        return "coauthor"
    if c["committer_email"].lower() in my_emails:  # docs: the person who rebased also gets credit
        return "committer"
    return None


def counted_commits(mode):
    out = collections.defaultdict(list)
    seen = set()
    ever = {tuple(l.split("\t")) for l in (ROOT / "data/ever_default.tsv").read_text("utf-8").splitlines()}
    for l in (ROOT / "data/commits.ndjson").open(encoding="utf-8"):
        c = json.loads(l)
        if (c["repo"], c["sha"]) not in ever or repos[c["repo"]]["fork"] or not mine(c):
            continue
        key = (c["repo"], c["sha"])
        if key in seen:
            continue
        seen.add(key)
        out[day(c["author_date"], mode)].append(c)
    return out


def other(mode):
    out = collections.defaultdict(list)
    for f, kind in [(f"search_author_{login()}_type_pr.ndjson", "pr"), (f"search_author_{login()}_type_issue.ndjson", "issue")]:
        for l in (ROOT / "api" / f).read_text("utf-8").splitlines():
            d = json.loads(l)
            if d["user"].lower() != LOGIN:  # e.g. Copilot agent PRs assigned to the user
                continue
            out[day(d["created_at"].replace("Z", "+00:00"), "oslo")].append((kind, d["url"]))
    for r in repos.values():
        if r["owner"].lower() == LOGIN:  # forks count as created repos too
            out[day(r["created_at"].replace("Z", "+00:00"), "oslo")].append(("repo", r["full_name"]))
    return out


def main():
    cal_file = sys.argv[1] if len(sys.argv) > 1 else "api/calendar_default_window.json"
    mode = sys.argv[2] if len(sys.argv) > 2 else "commit"
    cal = json.load(open(ROOT / cal_file))["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    gh = {d["date"]: d["contributionCount"] for w in cal["weeks"] for d in w["contributionDays"]}
    cm, ot = counted_commits(mode), other(mode)
    diff = []
    tot_c = tot_o = 0
    for d in sorted(gh):
        nc, no = len(cm.get(d, [])), len(ot.get(d, []))
        tot_c += nc
        tot_o += no
        if nc + no != gh[d]:
            diff.append((d, gh[d], nc, no))
    print(f"github={sum(gh.values())} mine: commits={tot_c} other={tot_o} sum={tot_c + tot_o} mismatched_days={len(diff)}")
    for d in diff:
        print("  ", d)


if __name__ == "__main__":
    main()
