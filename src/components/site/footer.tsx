import Link from "next/link";
import { navigation, site, telLink } from "@/features/site";
import { HomeLink } from "./home-link";
import { Logo } from "./logo";
import { Wordmark } from "./wordmark";
import { Seen } from "@/components/motion/seen";

const link = "inline-block py-1.5 text-stone-300 underline-offset-4 hover:text-white hover:underline";

export function Footer() {
  return (
    <footer className="bg-ink text-stone-300">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><HomeLink aria-label="New Tech, home" className="inline-flex"><Logo inverse /></HomeLink><p className="mt-4 max-w-sm">{site.address[0]}<br />{site.address[1]}</p></div>
        <nav aria-label="Footer"><h2 className="text-base text-white">Explore</h2><ul className="mt-2">{navigation.map((item) => <li key={item.href}><Link className={link} href={item.href}>{item.label}</Link></li>)}</ul></nav>
        <div><h2 className="text-base text-white">Contact</h2>
          <ul className="mt-2">{site.phones.map((phone) => <li key={phone}><a className={link} href={telLink(phone)}>{phone}</a></li>)}<li><a className={link} href={`mailto:${site.email}`}>{site.email}</a></li><li><a className={link} href={site.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li><li><a className={link} href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li></ul>
        </div>
      </div>
      <div className="shell pb-10 pt-2 lg:pb-14"><Seen><Wordmark /></Seen></div>
      <div className="border-t border-white/10"><div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5 text-sm"><p>© {new Date().getFullYear()} {site.fullName}</p><p className="flex gap-5"><Link className={link} href="/privacy">Privacy</Link><Link className={link} href="/terms">Terms</Link></p></div></div>
    </footer>
  );
}
