import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { PageHeader } from "./page-header";

const isHeading = (node: ReactNode): node is ReactElement<{ id?: string; children: string }> => isValidElement(node) && node.type === "h2";
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** A page people came to read. Every h2 in the text gets an address and a line in the contents list. */
export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const parts = Children.toArray(children).map((node) => (isHeading(node) ? cloneElement(node, { id: slug(node.props.children) }) : node));
  return (
    <>
      <PageHeader calm title={title}><p>Last updated {updated}</p></PageHeader>
      <div className="shell grid gap-x-16 gap-y-10 pb-24 pt-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:pt-16">
        <nav aria-labelledby="contents" className="self-start rounded-xl border bg-card p-5 lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto">
          <p id="contents" className="font-display text-lg font-bold">On this page</p>
          <ul className="mt-2 grid sm:grid-cols-2 lg:grid-cols-1">{parts.filter(isHeading).map((heading) => <li key={heading.props.id}><a href={`#${heading.props.id}`} className="flex min-h-11 items-center py-1.5 leading-snug text-primary underline-offset-4 hover:underline">{heading.props.children}</a></li>)}</ul>
        </nav>
        <div className="max-w-[42rem] text-lg leading-relaxed [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-2xl sm:[&_h2]:text-[1.75rem] [&_li]:mt-2 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:marker:text-stone-400">{parts}</div>
      </div>
    </>
  );
}
