import audit from "@/data/github_audit.json";
import { CountRow, GitHubStats } from "@/lib/types";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/* label + count rows */
function CountRows({ id, rows }: { id: string; rows: CountRow[] }) {
  return (
    <dl id={id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-subgrid col-span-full">
          <dt>
            {row.label}
            {row.note && <span className="text-secondary"> ({row.note})</span>}
          </dt>
          <dd className="text-right font-medium tabular-nums">{row.count}</dd>
        </div>
      ))}
    </dl>
  );
}

/* Dialog body of the GitHub contributions stat.
   Live part: number, period and breakdown come from GitHub with the stat itself.
   Audit part: a dated check that none of it comes from bots. data/github_audit.json is written
   by `npm run audit:github`, never by hand. */
export default function GithubAuditInfo({ github }: { github: GitHubStats }) {
  const unmatched = audit.total - audit.matched;
  return (
    <div
      id="github-audit-info"
      className="flex flex-col gap-4 text-sm text-primary"
    >
      <section id="github-audit-live" className="flex flex-col gap-2">
        <p id="github-audit-intro">
          <strong>{github.totalContributions}</strong> contributions from{" "}
          {formatDate(github.contributionPeriod.start)} to{" "}
          {formatDate(github.contributionPeriod.end)}, counted by GitHub itself.
          Same number as on{" "}
          <a
            id="github-audit-profile-link"
            href={audit.profile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {audit.profile.label}
          </a>
          .
        </p>
        <CountRows
          id="github-audit-live-rows"
          rows={github.contributionBreakdown}
        />
      </section>

      <section id="github-audit-breakdown" className="flex flex-col gap-2">
        <h3 className="font-medium">Audit, {formatDate(audit.date)}</h3>
        <p className="text-secondary">
          {audit.matched} of the {audit.total} contributions from{" "}
          {formatDate(audit.period.start)} to {formatDate(audit.period.end)}{" "}
          were matched one to one, per repository and day, against the full
          history
          of {audit.reposChecked} repositories: {audit.reposOwn} of my own and{" "}
          {audit.reposEmployers} at employers (
          {audit.commitsChecked.toLocaleString("en")} commits).{" "}
          {audit.releasePullRequests} of the {audit.pullRequests} pull requests
          were release steps.
          {unmatched > 0 &&
            ` The other ${unmatched} cannot be tied to a saved commit: joining an organisation, or history that was rewritten later.`}
        </p>
      </section>

      <section id="github-audit-automated" className="flex flex-col gap-2">
        <h3 className="font-medium">Automated contributions found</h3>
        <CountRows id="github-audit-automated-rows" rows={audit.automated} />
        <p className="text-secondary">
          GitHub only counts commits written with an email linked to my account.
          Bots commit under their own identity, so they never count.{" "}
          <a
            id="github-audit-rules-link"
            href={audit.rules.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {audit.rules.label}
          </a>
        </p>
      </section>
    </div>
  );
}
