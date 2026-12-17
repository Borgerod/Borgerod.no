export type ComponentBaseProps = {
  className?: string;
};
export type TagItem = {
  id: string;
  name: string;
  url: string;
};

export type ProjectLabels = {
  who: string; // who it was made for
  type: string; // what it is
  code: string; // repo access
};

export type ProjectItem = TagItem & {
  icon: string;
  alt: string;
  description: string;
  coretool: string;
  subtools: string[];
  start: string; // YYYY-MM
  labels: ProjectLabels;
  listAfter?: string; // id of the project to list this one after in the Projects stat
};

export type PortfolioProject = ProjectItem & {
  year: string;
  summary: string;
  capabilities: string[];
};

export type TallyItem = { key: string; name: string; count: number };

export type PortfolioStatGroup = {
  title: string;
  items: { name: string; count?: number; search?: string }[];
};

export type PortfolioStat = {
  id: string;
  label: string;
  search: boolean;
  info: string;
  count: number;
  groups: PortfolioStatGroup[];
};

export type JobItem = {
  id: string;
  period: { start: string; end: string };
  title: string;
  employer: string;
  employer_profile: {
    name: string;
    avatar: string;
    logo: string;
    website: string;
    industry: string;
    description: string;
  };
  location: string;
  isProject: boolean;
  position: string[];
  responsibilities: string[];
  languages: string[];
  tools: string[];
  achievements: string[];
  description: string;
  assets: string[];
  embeds: EmbedItem[];
  time_spent?: string; // work time on a project, counted from days with commits
  projects?: JobProject[];
};

// A standalone HTML page (e.g. a research report) shown inside the job/project page
export type EmbedItem = {
  title: string;
  src: string; // path under /public, same-origin so it can be framed
};

// A project inside a job. Its JobItem fields replace the job's own when its tab is picked.
export type JobProject = Pick<
  JobItem,
  | "id"
  | "title"
  | "description"
  | "languages"
  | "tools"
  | "achievements"
  | "responsibilities"
  | "assets"
  | "embeds"
  | "time_spent"
> & {
  name: string;
  repo: string;
  page: string; // project page on this site, "" until the page exists
};

export type Stats = {
  github: GitHubStats | null;
  leetCode: LeetCodeStats | null;
  honeypot: HoneypotStats | null;
  security: SecurityStats | null;
};

export type SecurityStats = {
  layers: number; // security measures on the site
  botsStopped: number; // failed the "are you human" check
  phoneReveals: number; // passed it and got the phone number
};

export type HoneypotStats = {
  issued: number;
  caught: number;
};

export type BentoItem = {
  text: string | string[];
  span: number | number[];
};
export type GitHubStats = {
  yearsExp: number;
  yearsExpProf: number;
  totalRepos: number;
  totalContributions: number;
  contributionPeriod: { start: string; end: string }; // ISO dates, the 12 months GitHub counted
  contributionBreakdown: CountRow[]; // adds up to totalContributions
};

// one label + count line (contribution breakdown, audit)
export type CountRow = { label: string; count: number; note?: string };

export type LeetCodeStatList = {
  beatsPercentage: LeetCodeBeats[];
  submissions: LeetCodeSubmission[];
};

export type LeetCodeStats = {
  beatsPercentage: number;
  allSubmissions: number;
};

export type LeetCodeSubmission = {
  // child type of LeetCodeStats
  difficulty: "All" | "Easy" | "Medium" | "Hard";
  count: number;
  submissions: number;
};

export type LeetCodeBeats = {
  // child type of LeetCodeStats
  difficulty: "Easy" | "Medium" | "Hard";
  percentage: number;
};
