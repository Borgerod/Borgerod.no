import projectsData from "@data/projects.json";
import statsConfig from "@data/portfolio.stats.json";
import {
  PortfolioProject,
  PortfolioStat,
  PortfolioStatGroup,
  ProjectItem,
  TallyItem,
} from "@/lib/types";

/* text in each project description that starts the capabilities list */
const CAPABILITIES_MARK = "Demonstrates capabilities of:";

type CategoryMap = Record<string, string[]>;
type StatBuild = Pick<PortfolioStat, "count" | "groups">;

/* match key for an item: lowercase, letters/digits/+/# only */
export const normalize = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9+#]/g, "");

/* core tools of a project: "Python | Flutter (dart)" -> ["Python", "Flutter"] */
const coreToolsOf = (coretool: string) =>
  coretool
    .split("|")
    .map((tool) => tool.split("(")[0].trim())
    .filter(Boolean);

/* how many projects use each item; first spelling wins */
export function tally(lists: string[][]): TallyItem[] {
  const counts = new Map<string, { name: string; count: number }>();
  lists.forEach((list) =>
    new Set(list.map(normalize)).forEach((key) => {
      const name = list.find((item) => normalize(item) === key) ?? key;
      const entry = counts.get(key) ?? { name, count: 0 };
      entry.count++;
      counts.set(key, entry);
    }),
  );
  return [...counts.entries()]
    .map(([key, entry]) => ({ key, ...entry }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

const toPortfolioProject =(project: ProjectItem): PortfolioProject => {
  const [summary, capabilities = ""] =
    project.description.split(CAPABILITIES_MARK);
  return {
    ...project,
    year: project.start.slice(0, 4),
    summary: summary.trim(),
    capabilities: capabilities
      .split(",")
      .map((item) => item.trim().replace(/\.$/, ""))
      .filter(Boolean),
  };
};

/* projects in data order (decides the first spelling in tallies) */
const dataProjects = (projectsData as ProjectItem[]).map(toPortfolioProject);

/* newest first; same start keeps data order */
export const portfolioProjects: PortfolioProject[] = dataProjects
  .map((project, index) => ({ project, index }))
  .sort(
    (a, b) =>
      b.project.start.localeCompare(a.project.start) || a.index - b.index,
  )
  .map(({ project }) => project);

/* searchable text per item: its name + its categories + every project using it */
function searchTextFor(
  field: "capabilities" | "subtools",
  categories: CategoryMap,
) {
  const categoriesByKey: Record<string, string[]> = {};
  Object.entries(categories).forEach(([category, items]) =>
    items.forEach((item) =>
      (categoriesByKey[normalize(item)] ??= []).push(category),
    ),
  );
  const usedBy: Record<string, string[]> = {};
  portfolioProjects.forEach((project) =>
    project[field].forEach((item) =>
      (usedBy[normalize(item)] ??= []).push(
        project.name,
        ...Object.values(project.labels),
        project.coretool,
        project.year,
      ),
    ),
  );
  return (item: TallyItem) =>
    [item.name, ...(categoriesByKey[item.key] ?? []), ...(usedBy[item.key] ?? [])]
      .join(" ")
      .toLowerCase();
}

/* one "All" group of counted items */
function countedStat(
  items: TallyItem[],
  searchText?: (item: TallyItem) => string,
): StatBuild {
  return {
    count: items.length,
    groups: [
      {
        title: "All",
        items: items.map((item) => ({
          name: item.name,
          count: item.count,
          search: searchText?.(item),
        })),
      },
    ],
  };
}

/* projects grouped by who they were made for; a code label that is also a group name wins */
function projectsStat(): StatBuild {
  const groupNames = statsConfig.projectGroups;
  const groupOf = (project: PortfolioProject) =>
    groupNames.includes(project.labels.code)
      ? project.labels.code
      : project.labels.who;
  const groups: PortfolioStatGroup[] = groupNames.map((title) => {
    const members = portfolioProjects.filter(
      (project) => groupOf(project) === title,
    );
    /* hand-picked spots: listAfter = show right after that project */
    const ordered = members.reduce<PortfolioProject[]>((list, project) => {
      if (
        project.listAfter &&
        members.some((other) => other.id === project.listAfter)
      )
        return list;
      list.push(project);
      members
        .filter((other) => other.listAfter === project.id)
        .forEach((other) => list.push(other));
      return list;
    }, []);
    return { title, items: ordered.map((project) => ({ name: project.name })) };
  });
  return { count: portfolioProjects.length, groups };
}

const statBuilders: Record<string, () => StatBuild> = {
  projects: projectsStat,
  languages: () =>
    countedStat(
      tally(dataProjects.map((project) => coreToolsOf(project.coretool))),
    ),
  capabilities: () => {
    const items = tally(portfolioProjects.map((project) => project.capabilities));
    return countedStat(
      items,
      searchTextFor("capabilities", statsConfig.searchCategories.capabilities),
    );
  },
  tools: () => {
    const items = tally(dataProjects.map((project) => project.subtools));
    return countedStat(
      items,
      searchTextFor("subtools", statsConfig.searchCategories.tools),
    );
  },
};

export const portfolioStats: PortfolioStat[] = statsConfig.stats.map(
  (stat) => ({ ...stat, ...statBuilders[stat.id]() }),
);
