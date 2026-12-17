"""One command: refresh the saved GitHub history, redo the audit, write the result for the website.

Usage: npm run audit:github          (= python scripts/github-audit/update_audit.py)
The saved history lives outside this repo, see history_dir.py. An empty folder works: everything is fetched again.
Once a year .github/workflows/github-audit.yml runs it on GitHub.

Steps
 1. repo list          -> api/repos.ndjson
 2. mirrors            -> repos/*.git   (clone new, fetch the rest; nothing is ever pruned)
 3. push logs          -> api/activity/*.ndjson
 4. pin lost commits, read all commits, find commits ever on a default branch (the three older scripts)
 5. link new commit emails to GitHub logins -> data/email_to_login.tsv
 6. GitHub's own counts for the rolling 12 months -> api/contributions_window.json
 7. compare per repo per day, look for bots, write <website>/src/data/github_audit.json

Needs: `gh` logged in (repo list, clones, push logs) and a token that may read the private contribution
counts (the gh login may not): AUDIT_GITHUB_TOKEN, or else GITHUB_TOKEN in .env.local or .env (the site's own).
Stops with an error instead of writing a result when anything could not be fetched.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import os
import re
import subprocess
import sys
import urllib.request

from history_dir import PUBLIC_LOG, ROOT, SCRIPTS, SITE, login

OUT = SITE / "src/data/github_audit.json"
REPO_FIELDS = "{archived,created_at,default_branch,fork,full_name,owner:.owner.login,private,pushed_at,size}"

# identities that are never the user. AI agents are NOT listed: the user counts those as own work.
BOTS = {
    "Dependabot": re.compile(r"dependabot", re.I),
    "Profile README bot": re.compile(r"profile-summary-cards-bot", re.I),
}
# a "scheduled script" = same repo, same 5 minutes of the clock, on many different days
SCHEDULE_MIN_DAYS = 8
SCHEDULE_MIN_SHARE = 0.25  # of the repo's active days
RELEASE_PR = re.compile(r" - release \S+$|merge production back into")


def fail(what, private_detail=""):
    """Stop without writing a result. The detail can name private repositories: never in a public log."""
    sys.exit(f"FAILED: {what}" + ("" if PUBLIC_LOG or not private_detail else f"\n{private_detail}"))


def run(*cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, **kw)
    if r.returncode:
        fail(f"{cmd[0]} {cmd[1]}", f"{' '.join(map(str, cmd))}\n{r.stderr.decode('utf-8', 'replace')}")
    return r.stdout.decode("utf-8", "replace")


def gh_lines(path, *args):
    return [json.loads(l) for l in run("gh", "api", "--paginate", path, *args).splitlines() if l.strip()]


def step(n, text):
    print(f"[{n}/7] {text}", flush=True)


def slug(full_name):
    return full_name.replace("/", "__", 1)


def site_token():
    if os.environ.get("AUDIT_GITHUB_TOKEN"):
        return os.environ["AUDIT_GITHUB_TOKEN"]
    for name in (".env.local", ".env"):
        f = SITE / name
        if f.exists():
            m = re.search(r"^GITHUB_TOKEN=[\"']?([^\"'\r\n]+)", f.read_text("utf-8"), re.M)
            if m:
                return m[1]
    fail("no AUDIT_GITHUB_TOKEN, and no GITHUB_TOKEN in .env.local or .env")


def graphql(token, query, **variables):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        json.dumps({"query": query, "variables": variables}).encode(),
        {"Authorization": "bearer " + token},
    )
    d = json.load(urllib.request.urlopen(req))
    if d.get("errors"):
        fail("GitHub GraphQL", str(d["errors"]))
    return d["data"]


def update_repo_list():
    f = ROOT / "api/repos.ndjson"
    old = {json.loads(l)["full_name"]: json.loads(l) for l in f.read_text("utf-8").splitlines()} if f.exists() else {}
    now = {r["full_name"]: r for r in gh_lines("user/repos?per_page=100", "--jq", f".[] | {REPO_FIELDS}")}
    if not now:
        sys.exit("FAILED: GitHub returned no repositories")
    for name, r in old.items():  # deleted or lost access: keep the saved history
        if name not in now:
            now[name] = {**r, "gone": True}
    f.write_text("".join(json.dumps(now[n], sort_keys=True) + "\n" for n in sorted(now)), "utf-8", newline="\n")
    return now


def sync_mirror(repo):
    git = ROOT / "repos" / (slug(repo["full_name"]) + ".git")
    if repo.get("gone"):
        return
    if git.exists():
        # no --prune: deleted branches and the pinned refs/orphans/* must stay
        run("git", "-C", str(git), "fetch", "-q", "origin")
    else:
        run("git", "clone", "-q", "--mirror", "--filter=blob:none", f"https://github.com/{repo['full_name']}.git", str(git))


def sync_activity(repo):
    if repo.get("gone"):
        return
    rows = gh_lines(f"repos/{repo['full_name']}/activity?per_page=100", "--jq", ".[]")
    f = ROOT / "api/activity" / (slug(repo["full_name"]) + ".ndjson")
    f.write_text("".join(json.dumps(r, sort_keys=True) + "\n" for r in rows), "utf-8", newline="\n")


def for_all(fn, repos):
    with cf.ThreadPoolExecutor(8) as pool:
        list(pool.map(fn, repos.values()))


def link_new_emails():
    """Ask GitHub which login a commit email belongs to, for emails not seen before."""
    f = ROOT / "data/email_to_login.tsv"
    f.touch()
    known = {l.split("\t")[0].lower() for l in f.read_text("utf-8").splitlines() if "\t" in l}
    sample, count = {}, collections.Counter()
    for l in (ROOT / "data/commits.ndjson").open(encoding="utf-8"):
        c = json.loads(l)
        e = c["author_email"].lower()
        count[e] += 1
        if e and e not in known:
            sample.setdefault(e, c)
    with f.open("a", encoding="utf-8", newline="\n") as out:
        for e, c in sorted(sample.items()):
            r = subprocess.run(["gh", "api", f"repos/{c['repo']}/commits/{c['sha']}", "--jq", ".author.login // \"\""], capture_output=True, text=True)
            login = r.stdout.strip() if r.returncode == 0 and "\n" not in r.stdout.strip() else ""
            out.write(f"{e}\t{login}\t{count[e]}\n")
            if not PUBLIC_LOG:
                print(f"      new email {c['author_email']} -> {login or '(no GitHub account)'}")


WINDOW_QUERY = """{ viewer { login contributionsCollection {
  startedAt endedAt hasAnyRestrictedContributions
  totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions
  totalIssueContributions totalRepositoryContributions
  contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
  commitContributionsByRepository(maxRepositories: 100) {
    repository { nameWithOwner }
    contributions(first: 100) { totalCount pageInfo { hasNextPage } nodes { occurredAt commitCount } }
  }
} } }"""


def fetch_window(token):
    data = graphql(token, WINDOW_QUERY)["viewer"]
    col = data["contributionsCollection"]
    by_repo = col["commitContributionsByRepository"]
    if col["hasAnyRestrictedContributions"]:
        sys.exit("FAILED: the site token cannot read the private contribution counts")
    if len(by_repo) >= 100 or any(r["contributions"]["pageInfo"]["hasNextPage"] for r in by_repo):
        sys.exit("FAILED: more repos or days than one GitHub page holds; add paging to WINDOW_QUERY")
    if sum(n["commitCount"] for r in by_repo for n in r["contributions"]["nodes"]) != col["totalCommitContributions"]:
        sys.exit("FAILED: GitHub's per-repo commit counts do not add up to its own total")
    (ROOT / "api/contributions_window.json").write_text(json.dumps(data, indent=1), "utf-8", newline="\n")
    return data


def fetch_pull_requests(login, start, end):
    """Own pull requests opened in the period. GitHub's search holds 1000 per question, so ask month by month."""
    first = dt.date.fromisoformat(start) - dt.timedelta(days=1)  # search days are UTC, the calendar is local
    last = dt.date.fromisoformat(end) + dt.timedelta(days=1)
    rows, a = {}, first
    while a <= last:
        b = min((a.replace(day=1) + dt.timedelta(days=32)).replace(day=1) - dt.timedelta(days=1), last)
        q = f"author:{login} type:pr created:{a}..{b}"
        for r in gh_lines("search/issues", "-X", "GET", "-f", f"q={q}", "-f", "per_page=100", "--jq",
                          ".items[] | {url:.html_url,title,created_at,user:.user.login}"):
            if r["user"].lower() == login.lower():  # not e.g. Copilot agent pull requests assigned to the user
                rows[r["url"]] = r
        a = b + dt.timedelta(days=1)
    f = ROOT / "api/pull_requests_window.ndjson"
    f.write_text("".join(json.dumps(r, sort_keys=True) + "\n" for r in rows.values()), "utf-8", newline="\n")
    return list(rows.values())


def scheduled_commits(commits):
    """Commits that sit in a clock slot a repo hits on suspiciously many days (the old streak-bot pattern)."""
    slots, days = collections.defaultdict(list), collections.defaultdict(set)
    for day, c in commits:
        t = dt.datetime.fromisoformat(c["author_date"])
        minute = t.hour * 60 + t.minute
        days[c["repo"]].add(day)
        for grid in (minute // 5, 1000 + ((minute + 2) % 1440) // 5):  # two grids, so a slot edge cannot hide it
            slots[(c["repo"], grid)].append((day, c["sha"]))
    hit = set()
    for (repo, _), rows in slots.items():
        n = len({d for d, _ in rows})
        if n >= SCHEDULE_MIN_DAYS and n >= SCHEDULE_MIN_SHARE * len(days[repo]):
            hit |= {sha for _, sha in rows}
    return hit


def audit(repos, window):
    import reconcile  # reads the files the steps above just rebuilt

    login = window["login"]
    if login.lower() != reconcile.LOGIN:
        fail("the token and the gh login are two different GitHub users")
    col = window["contributionsCollection"]
    cal = [d for w in col["contributionCalendar"]["weeks"] for d in w["contributionDays"]]
    start, end = cal[0]["date"], cal[-1]["date"]
    total = col["contributionCalendar"]["totalContributions"]

    # every own commit that was ever on a default branch, per (repo, day): what GitHub can count
    mine = collections.defaultdict(list)
    for day, cs in reconcile.counted_commits("commit").items():
        if start <= day <= end:
            for c in cs:
                mine[(c["repo"], day)].append(c)

    github, missing_repo = {}, []
    for r in col["commitContributionsByRepository"]:
        name = r["repository"]["nameWithOwner"]
        if name not in repos:
            missing_repo.append(name)
        for n in r["contributions"]["nodes"]:
            github[(name, n["occurredAt"][:10])] = n["commitCount"]
    if missing_repo:
        fail(f"GitHub counts commits in {len(missing_repo)} repos that are not saved", str(missing_repo))

    # a repo GitHub counts commits in, where the saved history has not one own commit: the history
    # was not read right (e.g. a commit email not linked to the login). Never publish that as a result.
    unread = sorted({repo for repo, _ in github} - {repo for repo, _ in mine})
    if unread:
        fail(f"the saved history has none of the commits GitHub counts in {len(unread)} repos", str(unread))

    gaps = [(k, n, len(mine.get(k, []))) for k, n in sorted(github.items()) if n > len(mine.get(k, []))]
    unmatched_commits = sum(n - m for _, n, m in gaps)

    checked = [(day, c) for (repo, day), cs in mine.items() for c in cs]
    automated = []
    for label, pattern in BOTS.items():
        automated.append({"label": label, "count": sum(
            bool(pattern.search(" ".join([c["author_name"], c["author_email"], c["committer_name"], c["committer_email"]])))
            for _, c in checked)})
    automated.append({"label": "Scheduled scripts", "count": len(scheduled_commits(checked))})

    prs = [p for p in fetch_pull_requests(login, start, end)
           if start <= reconcile.day(p["created_at"].replace("Z", "+00:00"), "oslo") <= end]
    if len(prs) != col["totalPullRequestContributions"]:
        sys.exit(f"FAILED: found {len(prs)} pull requests, GitHub counts {col['totalPullRequestContributions']}")
    typed = (col["totalCommitContributions"] + col["totalPullRequestContributions"] + col["totalPullRequestReviewContributions"]
             + col["totalIssueContributions"] + col["totalRepositoryContributions"])

    result = {
        "date": dt.date.today().isoformat(),
        "period": {"start": start, "end": end},
        "total": total,
        # commits not found one to one (history rewritten by force-push) + what GitHub lists under no type (e.g. joined an organisation)
        "matched": total - unmatched_commits - (total - typed),
        "reposChecked": len(repos),
        "reposOwn": sum(r["owner"].lower() == login.lower() for r in repos.values()),
        "reposEmployers": sum(r["owner"].lower() != login.lower() for r in repos.values()),
        "commitsChecked": sum(1 for _ in (ROOT / "data/commits.ndjson").open(encoding="utf-8")),
        "pullRequests": len(prs),
        "releasePullRequests": sum(bool(RELEASE_PR.search(p["title"])) for p in prs),
        "automated": automated,
    }
    return result, gaps, total - typed


def main():
    for folder in ("api/activity", "data", "repos"):
        (ROOT / folder).mkdir(parents=True, exist_ok=True)
    token = site_token()
    step(1, "repo list")
    repos = update_repo_list()
    step(2, f"mirrors ({len(repos)} repos)")
    for_all(sync_mirror, repos)
    step(3, "push logs")
    for_all(sync_activity, repos)
    step(4, "read commits")
    for script in ("pin_activity_shas.py", "extract_commits.py", "ever_default.py"):
        run(sys.executable, str(SCRIPTS / script))
    step(5, "new commit emails")
    link_new_emails()
    step(6, "GitHub's own counts")
    window = fetch_window(token)
    step(7, "compare and write")
    result, gaps, untyped = audit(repos, window)

    old = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {}
    OUT.write_text(json.dumps({**old, **result}, indent=2, ensure_ascii=False) + "\n", "utf-8", newline="\n")

    print(f"\nPeriod      {result['period']['start']} -> {result['period']['end']}")
    print(f"Total       {result['total']}")
    print(f"Matched     {result['matched']}")
    for k, n, m in gaps:
        print(f"  GitHub counts {n}, saved history has {m}: {'(repo hidden)' if PUBLIC_LOG else k[0]} {k[1]}")
    if untyped:
        print(f"  {untyped} listed by GitHub under no type (e.g. joined an organisation)")
    for row in result["automated"]:
        print(f"{row['label']:<20}{row['count']}")
    print(f"\nWrote {OUT.relative_to(SITE)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # a traceback can name private repositories
        if not PUBLIC_LOG:
            raise
        sys.exit(f"FAILED: {type(e).__name__}")
