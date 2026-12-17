import {
  GitHubStats,
  LeetCodeStatList,
  LeetCodeStats,
  LeetCodeSubmission,
} from "@/lib/types";

// Server-only: called from StatCard (a server component), so the numbers are
// part of the page HTML and never re-fetched in the browser. Caching lives in
// StatCard.

const GITHUB_USERNAME = "borgerod";
const GITHUB_API_URL = "https://api.github.com/graphql";

const GITHUB_QUERY = `
  query {
    user(login: "${GITHUB_USERNAME}") {
      createdAt
      repositories(ownerAffiliations: OWNER) {
        totalCount
      }
      contributionsCollection {
        startedAt
        endedAt
        totalCommitContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalIssueContributions
        totalRepositoryContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
        }
      }
    }
  }
`;

export async function getGithubStats(): Promise<GitHubStats> {
  const res = await fetch(GITHUB_API_URL, {
    method: "POST",
    headers: {
      Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: GITHUB_QUERY }),
  });

  if (!res.ok) throw new Error("Failed to fetch GitHub stats");

  const json = await res.json();
  const user = json.data.user;
  const startDate = new Date("2021-01-06T13:29:33Z");
  const profStart = new Date(user.createdAt);
  const today = new Date();
  const startDiff = today.getFullYear() - startDate.getFullYear();
  const profDiff = today.getFullYear() - profStart.getFullYear();
  const contributions = user.contributionsCollection;
  const totalContributions = contributions.contributionCalendar.totalContributions;
  // what the token may not read in detail, GitHub returns as one "restricted" sum
  const counted = [
    { label: "Commits", count: contributions.totalCommitContributions },
    { label: "Pull requests", count: contributions.totalPullRequestContributions },
    { label: "Reviews", count: contributions.totalPullRequestReviewContributions },
    { label: "Issues", count: contributions.totalIssueContributions },
    { label: "New repositories", count: contributions.totalRepositoryContributions },
    { label: "Private, not split by type", count: contributions.restrictedContributionsCount },
  ];
  const sum = counted.reduce((a, row) => a + row.count, 0);
  return {
    yearsExp: startDiff,
    yearsExpProf: profDiff,
    totalRepos: user.repositories.totalCount,
    totalContributions,
    contributionPeriod: {
      start: contributions.startedAt,
      end: contributions.endedAt,
    },
    // the calendar also counts a few things GitHub has no own counter for (e.g. joining an organisation)
    contributionBreakdown: [
      ...counted,
      { label: "Other, like joining an organisation", count: totalContributions - sum },
    ].filter((row) => row.count > 0),
  };
}

const LEETCODE_USERNAME = "Borgerod";
const LEETCODE_API_URL = "https://leetcode.com/graphql";

const LEETCODE_QUERY = `
  {
    matchedUser(username: "${LEETCODE_USERNAME}") {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      problemsSolvedBeatsStats {
        difficulty
        percentage
      }
    }
  }
`;

function getAverage({ submissions, beatsPercentage }: LeetCodeStatList) {
  const pct = (d: string) =>
    beatsPercentage.find((b) => b.difficulty === d)?.percentage ?? 0;

  const count = submissions.reduce((a, s) => a + s.count, 0);
  const weighted = submissions.reduce(
    (a, s) => a + pct(s.difficulty) * s.count,
    0,
  );

  return Number((weighted / count).toFixed(2));
}

export async function getLeetCodeStats(): Promise<LeetCodeStats> {
  const res = await fetch(LEETCODE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: LEETCODE_QUERY }),
  });

  if (!res.ok) throw new Error("Failed to fetch LeetCode stats");

  const json = await res.json();
  const user = json.data.matchedUser;

  const data: LeetCodeStatList = {
    submissions: user.submitStats.acSubmissionNum.filter(
      (s: LeetCodeSubmission) => s.difficulty !== "All",
    ),
    beatsPercentage: user.problemsSolvedBeatsStats,
  };

  return {
    beatsPercentage: getAverage(data),
    allSubmissions: user.submitStats.acSubmissionNum.find(
      (item: LeetCodeSubmission) => item.difficulty === "All",
    )!.count,
  };
}
