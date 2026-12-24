import { ComponentBaseProps } from "@/lib/types";
import tools from "@data/tools.json";
import helpers from "@data/tools.helpers.json";
import ListCard, { ListCardTab } from "./ListCard";

// Tools = standalone software, languages, complete tools. Helpers = packages and specific models.
const TOOL_LIST =
  "pb-2 md:max-h-[calc(5*(--spacing(3)+(--spacing(2.5))))]";

const TOOL_TABS: ListCardTab[] = [
  { id: "main-tools", label: "Tools", items: tools, className: TOOL_LIST },
  { id: "helper-tools", label: "Helpers", items: helpers, className: TOOL_LIST },
];

export default function ToolCard({
  className,
  children,
}: ComponentBaseProps & { children?: React.ReactNode }) {
  return (
    <ListCard id="tools" title="Tools" tabs={TOOL_TABS} className={className}>
      {children}
    </ListCard>
  );
}
