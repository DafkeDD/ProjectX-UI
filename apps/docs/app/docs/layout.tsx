import { Sidebar } from "@/components/site/sidebar";
import { componentsByCategory } from "@/lib/registry";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const groups = componentsByCategory().map((g) => ({
    category: g.category,
    items: g.items.map(({ name, title, description }) => ({ name, title, description })),
  }));
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-[220px_minmax(0,1fr)] md:px-6 lg:gap-12">
      <div className="md:sticky md:top-20 md:h-[calc(100dvh-6rem)] md:overflow-y-auto">
        <Sidebar groups={groups} />
      </div>
      <main className="min-w-0 pb-16">{children}</main>
    </div>
  );
}
