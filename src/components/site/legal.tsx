import type { ReactNode } from "react";

export const Legal = ({ title, updated, children }: { title: string; updated: string; children: ReactNode }) => (
  <article className="shell max-w-3xl pb-24 pt-12 text-lg leading-relaxed lg:pt-20 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:mt-1.5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6"><h1 className="text-4xl sm:text-5xl">{title}</h1><p className="mb-8 mt-4 text-muted-foreground">Last updated {updated}</p>{children}</article>
);
