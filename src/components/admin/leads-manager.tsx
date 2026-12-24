"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { selectClass } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { changeLeadStatus, removeLead } from "@/features/admin-actions";
import type { Lead } from "@/lib/schemas";
import { cn, formatDateTime } from "@/lib/utils";
import { AdminHeader, DeleteDialog, Empty, Saved, useAdminAction } from "./parts";

const PAGE = 25;
const readable = (phone: string) => phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");

export function LeadsManager({ leads, cutoff, firstStatus }: { leads: Lead[]; cutoff: string; /** The dashboard opens this page with one status already chosen. */ firstStatus: string }) {
  const action = useAdminAction();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState(firstStatus);
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState<Lead | null>(null);
  const needle = query.trim().toLowerCase();
  const digits = needle.replace(/[\s+-]/g, "");
  const found = leads.filter((lead) => (kind === "all" || lead.kind === kind) && (status === "all" || lead.status === status) && (!needle || `${lead.name} ${lead.email} ${lead.course} ${lead.resourceTitle ?? ""}`.toLowerCase().includes(needle) || (/^\d{3,}$/.test(digits) && lead.phone.includes(digits))));
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  const at = Math.min(page, pages - 1);
  const old = leads.filter((lead) => lead.createdAt < cutoff).length;
  const filter = (set: (value: string) => void) => (event: { target: { value: string } }) => { set(event.target.value); setPage(0); };
  return (
    <>
      <AdminHeader title="Contacts">{leads.length > 0 && <Button asChild variant="outline"><a href="/api/admin/leads"><Download />Export to Excel (CSV)</a></Button>}</AdminHeader>
      <Saved message={action.message} error={action.error} />
      {old > 0 && <p className="mb-5 rounded-lg border-2 border-notice p-4">{old} {old === 1 ? "contact is" : "contacts are"} more than 12 months old. Delete the ones you no longer need.</p>}
      {!leads.length ? <Empty title="No contacts yet">When someone sends an enquiry or asks for a PDF, their details appear here.</Empty> : <>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]"><Input type="search" aria-label="Search contacts" placeholder="Search name, phone or course" value={query} onChange={filter(setQuery)} /><select aria-label="Type" className={selectClass} value={kind} onChange={filter(setKind)}><option value="all">All types</option><option value="enquiry">Enquiries</option><option value="pdf">PDF requests</option></select><select aria-label="Status" className={selectClass} value={status} onChange={filter(setStatus)}><option value="all">Any status</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></div>
        <p role="status" className="mb-3 text-muted-foreground">{found.length} {found.length === 1 ? "contact" : "contacts"}</p>
        {!found.length ? <Empty title="No matches">Try a shorter search or a different filter.</Empty> : <ul className="divide-y overflow-hidden rounded-xl border bg-card">{found.slice(at * PAGE, (at + 1) * PAGE).map((lead) => (
          <li key={lead.id} className="grid gap-x-6 gap-y-2 p-4 sm:p-5 md:grid-cols-[1.2fr_1.2fr_1.4fr_auto] md:items-center">
            <div><strong className="text-lg">{lead.name}</strong><time dateTime={lead.createdAt} className={cn("block text-sm", lead.createdAt < cutoff ? "font-semibold text-notice" : "text-muted-foreground")}>{formatDateTime(lead.createdAt)}{lead.createdAt < cutoff && ", over 12 months old"}</time></div>
            <div><a href={`tel:${lead.phone}`} className="block font-semibold tabular-nums text-primary underline-offset-4 hover:underline">{readable(lead.phone)}</a>{lead.email && <a href={`mailto:${lead.email}`} className="block break-all text-muted-foreground underline-offset-4 hover:underline">{lead.email}</a>}</div>
            <div>{lead.kind === "pdf" ? `PDF: ${lead.resourceTitle}` : "Admission enquiry"}<span className="block text-muted-foreground">Course: {lead.course}</span></div>
            <div className="flex items-center gap-2"><select aria-label={`Status of ${lead.name}`} className={cn(selectClass, "h-11 w-36")} value={lead.status} disabled={action.pending} onChange={(event) => action.run(() => changeLeadStatus(lead.id, event.target.value), "Status updated")}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select><Button variant="ghost" size="icon" aria-label={`Delete ${lead.name}`} onClick={() => setDeleting(lead)}><Trash2 /></Button></div>
          </li>))}</ul>}
        {pages > 1 && <nav aria-label="Pages" className="mt-5 flex items-center justify-between"><Button variant="outline" disabled={at === 0} onClick={() => setPage(at - 1)}>Newer</Button><span>Page {at + 1} of {pages}</span><Button variant="outline" disabled={at === pages - 1} onClick={() => setPage(at + 1)}>Older</Button></nav>}
      </>}
      <DeleteDialog name={deleting?.name ?? null} pending={action.pending} onCancel={() => setDeleting(null)} onDelete={() => action.run(() => removeLead(deleting!.id), "Contact deleted", () => setDeleting(null))} />
    </>
  );
}
