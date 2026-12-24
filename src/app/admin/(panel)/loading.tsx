const block = "rounded-xl border bg-card p-5";
const bar = "block rounded-md bg-secondary motion-safe:animate-pulse";

/** Quiet shapes while a panel page is read from storage. They wait a moment, so quick pages do not flicker. */
export default function PanelLoading() {
  return (
    <div role="status" className="soft-in" style={{ animationDelay: "0.2s", animationDuration: "0.3s", animationFillMode: "backwards" }}>
      <span className="sr-only">Loading</span>
      <div aria-hidden="true">
        <div className="mb-6 flex items-center justify-between gap-4 lg:mb-8"><span className={`${bar} h-9 w-44 lg:h-11`} /><span className={`${bar} h-11 w-32`} /></div>
        <div className="mb-5 grid gap-5 sm:grid-cols-2">{[0, 1].map((at) => <div key={at} className={block}><span className={`${bar} h-5 w-36`} /><span className={`${bar} mt-3 h-9 w-20`} /></div>)}</div>
        <div className={block}>{["w-2/3", "w-1/2", "w-3/5", "w-2/5", "w-1/2"].map((width, at) => <div key={at} className="flex items-center justify-between gap-6 border-b py-4 first:pt-1 last:border-0 last:pb-1"><span className={`${bar} h-5 ${width}`} /><span className={`${bar} h-5 w-16`} /></div>)}</div>
      </div>
    </div>
  );
}
