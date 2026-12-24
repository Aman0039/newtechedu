"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Download, LoaderCircle } from "lucide-react";
import { Confetti } from "@/components/motion/confetti";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Certificate } from "@/features/certificates";
import { certificateFonts, certificateSvg, type CertificateFont } from "@/features/certificate-art";
import { certificatePng } from "@/features/certificate-png";
import { site } from "@/features/site";

/** Put inside the drawing, so the certificate looks the same on any computer. Without them it falls back to a plain font. */
export const loadCertificateFonts = () => Promise.all(certificateFonts.map(async ([family, weight, file]): Promise<CertificateFont> => {
  const response = await fetch(`/fonts/${file}.woff2`);
  if (!response.ok) throw new Error("Font missing");
  const bytes = new Uint8Array(await response.arrayBuffer());
  return { family, weight, base64: btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join("")) };
})).catch((): CertificateFont[] => []);

export function CertificateDialog({ certificate, fonts, open, onOpenChange, onClosed }: { certificate: Certificate; fonts: CertificateFont[]; open: boolean; onOpenChange: (open: boolean) => void; onClosed: () => void }) {
  const svg = useMemo(() => certificateSvg(certificate, { host: new URL(site.url).host, fonts, checked: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) }), [certificate, fonts]);
  const [file, setFile] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address must be created and released together
    setFile(url);
    return () => URL.revokeObjectURL(url);
  }, [svg]);
  const save = async () => {
    if (saving) return;
    setSaving(true); setFailed(false);
    try {
      const url = URL.createObjectURL(await certificatePng(svg));
      Object.assign(document.createElement("a"), { href: url, download: `new-tech-certificate-${certificate.number}.png` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000); // Phones can still be reading it after the click.
    } catch { setFailed(true); }
    setSaving(false);
  };
  const facts = [["Student", certificate.name], ["Course", certificate.course], ["Certificate number", certificate.number], ["Issue date", certificate.issued]] as const;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* As wide as the screen's height allows, so the whole certificate is visible at once. */}
      <DialogContent onCloseAutoFocus={(event) => { event.preventDefault(); onClosed(); }} className="max-h-[calc(100svh-1.5rem)] gap-4 overflow-y-auto rounded-2xl p-5 sm:max-w-[min(64rem,100%-3rem,(100svh-14rem)*1.414+3rem)] sm:p-6">
        <div className="pr-24"><DialogTitle className="flex items-center gap-2.5 font-display text-2xl font-bold leading-tight text-success"><BadgeCheck className="size-8 shrink-0" aria-hidden="true" />Genuine certificate</DialogTitle><DialogDescription className="mt-1 text-base">This certificate is in New Tech’s records.</DialogDescription></div>
        {/* The preview is a drawing. It ignores presses and right-clicks, so the button is the only way to save and always gives a PNG. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser, so there is nothing to optimise */}
        <div className="aspect-[1120/792] overflow-hidden rounded-md border bg-card">{file && <img src={file} alt={`Certificate ${certificate.number}, awarded to ${certificate.name} for ${certificate.course}, issued ${certificate.issued}`} width={1120} height={792} draggable={false} className="pointer-events-none size-full select-none" />}</div>
        <div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {facts.map(([label, value]) => <div key={label} className="min-w-0 sm:hidden"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="break-words font-semibold leading-snug">{value || "Not recorded"}</dd></div>)}
            <div className="col-span-2"><dt className="text-sm text-muted-foreground">Father’s name (partly hidden)</dt><dd className="font-semibold leading-snug">{certificate.father || "Not recorded"}</dd></div>
          </dl>
          {failed && <p role="alert" className="mt-3 font-semibold text-destructive">The image could not be made. Please try again.</p>}
        </div>
        {/* Beside the close button. */}
        <Button type="button" size="icon" variant="ghost" className="absolute right-14 top-3 size-11 text-primary" aria-label={saving ? "Making the image" : "Download as PNG"} title="Download as PNG" aria-disabled={saving} onClick={save}>{saving ? <LoaderCircle className="size-5 animate-spin" /> : <Download className="size-5" />}</Button>
        {open && <Confetti />}
      </DialogContent>
    </Dialog>
  );
}
