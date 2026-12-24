import type { ReactNode } from "react";

export const PageHeader = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="shell pb-10 pt-12 lg:pb-14 lg:pt-20"><h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl">{title}</h1>{children && <div className="mt-5 max-w-2xl text-lg text-muted-foreground">{children}</div>}</header>
);
