import { useEffect, useState, useRef, memo } from "react";
import type { FC, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  LaptopMinimal,
  ShieldCheck,
  ChevronUp,
  ChevronDown,
  Facebook,
  Instagram,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";

const COURSES = ["ADCA+", "DCA", "Tally", "GST", "Typing & More.."] as const;

type SocialLinkProps = {
  href: string;
  label: string;
  children: ReactNode;
};

const Hero: FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  const lastValue = useRef(false);
  const ticking = useRef(false);
  const viewportHeight = useRef(0);

  useEffect(() => {
    viewportHeight.current = window.innerHeight;

    const onScroll = () => {
      if (ticking.current) return;

      ticking.current = true;
      requestAnimationFrame(() => {
        const shouldShow = window.scrollY > viewportHeight.current;

        if (lastValue.current !== shouldShow) {
          lastValue.current = shouldShow;
          setShowScrollTop(shouldShow);
        }

        ticking.current = false;
      });
    };

    const setup = () => {
      window.addEventListener("scroll", onScroll, { passive: true });
    };

    if ("requestIdleCallback" in window) {
      (window as Window & {
        requestIdleCallback: (cb: () => void) => void;
      }).requestIdleCallback(setup);
    } else {
      setTimeout(setup, 1500);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="select-none relative min-h-[100svh] overflow-hidden">
      {/* Background (NOT LCP) */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/images/bgimg.webp"
          alt=""
          aria-hidden
          width={1920}
          height={1080}
          sizes="100vw"
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-white/75" />
      </div>

      {/* Container */}
      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          {/* LEFT — LCP TEXT */}
          <div className="max-w-2xl hero-critical">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-xl bg-white border shadow-sm">
                <LaptopMinimal className="w-10 h-10 text-stone-900" />
              </div>

              <div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                  <span className="text-stone-900">New</span>{" "}
                  <span className="bg-gradient-to-r from-stone-800 to-stone-700 bg-clip-text text-transparent">
                    Tech
                  </span>
                </h1>
                <p className="text-sm font-semibold text-gray-700 italic">
                  Computer Education Center
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {COURSES.map((course) => (
                <span
                  key={course}
                  className="px-3 py-1 text-xs font-semibold rounded-full bg-stone-800/90 text-white"
                >
                  {course}
                </span>
              ))}
            </div>

            <div className="max-w-lg md:w-[23rem] font-semibold rounded-xl bg-white/70 border border-stone-200 px-4 py-3 space-y-2 text-xs md:text-sm sm:text-base text-gray-800">
              <TrustItem icon={BadgeCheck} text="Government Registered" />
              <TrustItem
                icon={ShieldCheck}
                text="ISO Certified Computer Education Center"
              />
              <TrustItem
                icon={BadgeCheck}
                text="Focused on Skill Development"
              />
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                to="/courses"
                className="px-6 py-3 rounded-lg bg-stone-800 text-white font-semibold hover:bg-stone-900 transition"
              >
                Explore Courses
              </Link>

              <Link
                to="/verify-certificate"
                className="px-6 py-3 rounded-lg bg-white border font-semibold text-stone-800 hover:bg-stone-100 transition inline-flex items-center"
              >
                <ShieldCheck className="w-5 h-5 mr-2" />
                Verify Certificate
              </Link>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex justify-start md:justify-end">
            <DirectorCard />
          </div>
        </div>

        {/* SOCIAL */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          <div className="max-w-2xl flex flex-col gap-4 justify-center items-center lg:items-start">
            <p className="text-sm font-semibold bg-white/70 px-4 py-2 rounded-xl">
              Follow us on Social Media
            </p>

            <div className="flex gap-4">
              <SocialLink
                href="https://www.facebook.com/share/p/1CofNvD86g/"
                label="NewTech Computer Education Center on Facebook"
              >
                <Facebook className="w-5 h-5" aria-hidden="true" />
              </SocialLink>

              <SocialLink
                href="https://www.instagram.com/new_tech_computer_education"
                label="NewTech Computer Education Center on Instagram"
              >
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </SocialLink>

            </div>
          </div>

          <div className="flex justify-start md:justify-center lg:justify-end">
            <p className="max-w-md hover:bg-emerald-100 text-sm sm:text-base font-semibold leading-relaxed bg-white border-l-7 border-cyan-700 rounded-lg px-4 py-3 text-gray-800">
              Delivering{" "}
              <span className="text-cyan-700">hands-on computer education</span>{" "}
              with{" "}
              <span className="text-cyan-700">
                certified, job-ready programs
              </span>{" "}
              focused on{" "}
              <span className="text-gray-900">
                real-world skills and employability
              </span>
              .
            </p>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href="#contact"
            className="px-10 py-3 rounded-lg bg-cyan-800 text-white font-semibold hover:bg-cyan-900 transition"
          >
            Enquiry for Admission
          </a>
        </div>
      </div>

      {/* Bottom hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center text-gray-700">
        <span className="text-xs font-semibold mb-1">Explore More</span>
        <ChevronDown className="w-6 h-6 animate-bounce" />
      </div>

      {showScrollTop && <ScrollTopButton />}
    </section>
  );
};

/* ================= Memoized Components ================= */

const TrustItem = memo(
  ({ icon: Icon, text }: { icon: LucideIcon; text: string }) => (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 mt-0.5 shrink-0" />
      <span className="leading-snug">{text}</span>
    </div>
  )
);

const DirectorCard = memo(() => (
  <div className="w-full max-w-sm bg-white/80 font-semibold rounded-2xl shadow-lg p-6 text-center">
    <img
      src="/images/Director.webp"
      alt="Director"
      width={128}
      height={128}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      className="w-32 h-32 rounded-full object-cover mx-auto mb-4"
    />
    <h2 className="font-extrabold text-gray-900">Mr. Satish Pathak</h2>
    <p className="text-sm text-gray-800 font-bold mb-2">
      Director & Lead Instructor
    </p>
    <p className="text-sm text-gray-600 leading-relaxed">
      20+ years of experience in computer education focused on practical,
      career-oriented learning.
    </p>
  </div>
));

const ScrollTopButton = memo(() => (
  <button
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    className="cursor-pointer fixed bottom-6 right-6 z-50 bg-zinc-900 p-3 rounded-full shadow-lg"
  >
    <ChevronUp className="w-5 h-5 text-white" />
  </button>
));

const SocialLink = memo(
  ({ href, label, children }: SocialLinkProps) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="p-3 rounded-full bg-white border shadow hover:bg-stone-100 transition"
    >
      {children}
    </a>
  )
);

export default Hero;
