import { reportProblem } from "@/lib/report-problem";

/** Script errors that visitors run into. Browser extensions and cancelled requests cause many that have nothing to do with the website. */
const ours = (stack: string) => stack.includes(`${window.location.origin}/_next/`) && !/extension:\/\//.test(stack);
const ignore = /ResizeObserver loop|AbortError|aborted|NEXT_/i;

window.addEventListener("error", ({ message, error, filename }) => { if (ours(`${filename} ${error?.stack ?? ""}`) && !ignore.test(message)) reportProblem("website", message); });
window.addEventListener("unhandledrejection", ({ reason }) => { const text = reason instanceof Error ? `${reason.name}: ${reason.message}` : ""; if (text && ours(reason.stack ?? "") && !ignore.test(text)) reportProblem("website", text); });
