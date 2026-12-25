import type { ReactNode } from "react";
import { DoubleBack } from "@/components/site/double-back";
import { HomeButton } from "@/components/site/home-button";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { NoticeBar } from "@/components/site/notice-bar";
import { getPublicNotices } from "@/features/content";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const pinned = (await getPublicNotices()).find((notice) => notice.pinned);
  return (
    <>
      <a href="#main" className="fixed left-4 top-2 z-[60] -translate-y-20 rounded-lg bg-ink px-4 py-2 font-semibold text-white focus:translate-y-0">Skip to content</a>
      {pinned && <>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("nt-notice-closed")===${JSON.stringify(`${pinned.id}:${pinned.updatedAt}`).replace(/</g, "\\u003c")})document.documentElement.dataset.noticeClosed=""}catch{}` }} />
        <NoticeBar id={`${pinned.id}:${pinned.updatedAt}`} title={pinned.title} slug={pinned.slug} />
      </>}
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <HomeButton />
      <DoubleBack />
    </>
  );
}
