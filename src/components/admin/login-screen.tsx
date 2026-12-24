"use client";

import { useRef, useState, useTransition, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, TriangleAlert } from "lucide-react";
import { gsap, MOTION_OK, useGSAP } from "@/components/motion/gsap";
import { FieldError, TextField } from "@/components/site/field";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { signIn } from "@/features/admin-actions";

const Threads = dynamic(() => import("@/components/bits/Threads"), { ssr: false });
const nodes: [number, number][] = [[70, 330], [210, 200], [330, 270], [460, 110]];

export function LoginScreen() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  const [error, setError] = useState("");

  const { contextSafe } = useGSAP({ scope: root });

  const reduced = () => !window.matchMedia(MOTION_OK).matches;
  const shake = contextSafe(() => { if (!reduced()) gsap.fromTo("[data-form]", { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)", clearProps: "x" }); });
  const connect = contextSafe((then: () => void) => {
    if (reduced()) return then();
    gsap.timeline({ onComplete: then })
      .set("[data-pulse]", { opacity: 1 })
      .to("[data-pulse]", { motionPath: { path: "[data-link]", align: "[data-link]", alignOrigin: [0.5, 0.5] }, duration: 0.6, ease: "power2.in" })
      .to("[data-node]", { attr: { r: 13 }, fill: "#22d3ee", duration: 0.2, stagger: 0.04 }, 0.25);
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("username") || !data.get("password")) { setError("Enter your username and password."); return; }
    start(async () => {
      setError("");
      const result = await signIn(data).catch(() => ({ ok: false as const, error: "No connection. Check your internet and try again." }));
      if (!result.ok) { setError(result.error); shake(); form.querySelector<HTMLInputElement>("[name=password]")?.select(); return; }
      setLeaving(true);
      connect(() => router.replace("/admin/dashboard"));
    });
  };
  const watchCaps = (event: KeyboardEvent) => setCaps(event.getModifierState("CapsLock"));
  const busy = pending || leaving;

  return (
    <div ref={root} className="grid min-h-dvh bg-card lg:grid-cols-[1.1fr_1fr]">
      <div className="relative isolate flex flex-col justify-between overflow-hidden bg-ink p-6 text-white lg:p-12">
        <div aria-hidden="true" className="absolute inset-0 -z-10 hidden opacity-50 motion-reduce:hidden lg:block"><Threads color="#22d3ee" amplitude={1.1} distance={0.1} enableMouseInteraction /></div>
        <Logo inverse />
        <svg viewBox="0 0 530 400" fill="none" aria-hidden="true" className="mx-auto hidden w-full max-w-xl lg:block">
          <path data-link className="draw-line" pathLength={1} d="M70 330C120 330 150 200 210 200S280 270 330 270 400 110 460 110" stroke="#22d3ee" strokeWidth="3" />
          {nodes.map(([x, y], index) => <circle data-node className="pop-node" style={{ "--at": index } as CSSProperties} key={x} cx={x} cy={y} r="10" fill="#1c1917" stroke="#22d3ee" strokeWidth="3" />)}
          <circle data-pulse r="8" fill="#fff" opacity="0" />
        </svg>
        <p className="mt-3 max-w-md font-display text-lg font-bold leading-snug text-stone-200 lg:mt-0 lg:text-3xl">Notices, tests, PDFs and enquiries, all in one place.</p>
      </div>
      <main className="flex items-start justify-center p-6 pt-12 lg:items-center lg:p-12">
        <div data-form className="enter w-full max-w-sm">
          <h1 className="text-4xl">Welcome back</h1>
          <p className="mt-2 text-lg text-muted-foreground">Sign in to manage the New Tech website.</p>
          <form onSubmit={submit} noValidate className="mt-8 grid gap-5">
            <TextField id="username" name="username" label="Username" autoComplete="username" autoCapitalize="none" spellCheck={false} disabled={busy} required />
            <div className="relative">
              <TextField id="password" name="password" label="Password" type={visible ? "text" : "password"} autoComplete="current-password" disabled={busy} required onKeyUp={watchCaps} onKeyDown={watchCaps} onBlur={() => setCaps(false)} className="pr-13" />
              <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute right-0.5 top-[2.05rem] grid size-11 place-items-center rounded-md text-muted-foreground hover:text-foreground">{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
              <p role="status" className="text-sm font-semibold text-notice">{caps && <span className="mt-1.5 flex items-center gap-1.5"><TriangleAlert className="size-4" aria-hidden="true" />Caps Lock is on</span>}</p>
            </div>
            <div role="alert">{error && <FieldError>{error}</FieldError>}</div>
            <Button type="submit" size="lg" disabled={busy} className="disabled:opacity-80">{busy && <LoaderCircle className="animate-spin" />}{leaving ? "Opening dashboard" : pending ? "Signing in" : "Sign in"}</Button>
          </form>
          <Link href="/" className="mt-8 inline-flex items-center gap-2 py-2 font-semibold text-primary underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to website</Link>
        </div>
      </main>
    </div>
  );
}
