import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LaptopMinimal,
  ShieldCheck,
  ChevronUp,
  ChevronDown,
  Facebook,
  Instagram,
} from "lucide-react";

const courses = ["ADCA+", "DCA", "Tally", "GST", "Typing & More.."] as const;

const Hero: React.FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > window.innerHeight);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <section
      className="
        relative
        min-h-[100svh]
        flex
        flex-col
        justify-center
        px-5
        sm:px-6
        py-16
        sm:py-20
        overflow-hidden
        select-none
      "
    >
      {/* BACKGROUND */}
      <img
        src="/images/bgimg.webp"
        alt=""
        aria-hidden="true"
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = "/images/bgimg.jpg";
        }}
        className="absolute inset-0 w-full h-full object-cover -z-10"
      />

      <div className="absolute inset-0 bg-white/75 -z-10" />

      {/* MAIN CONTENT */}
      <div className="relative my-auto max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT */}
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-3">
              <div className="p-2 rounded-xl bg-white border shadow-md">
                <LaptopMinimal className="w-12 h-12 text-stone-900" />
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-none">
                <span className="text-stone-900">New</span>
                <span className="ml-1 bg-gradient-to-r from-stone-800 to-stone-700 bg-clip-text text-transparent">
                  Tech
                </span>
                <p className="text-sm font-semibold tracking-wide text-gray-700 italic">
                  Computer Training Center
                </p>
              </h1>
            </div>

            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
              {courses.map((course) => (
                <span
                  key={course}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-stone-800 text-white"
                >
                  {course}
                </span>
              ))}
            </div>

            <p className="text-base sm:text-lg text-gray-800 max-w-xl mx-auto lg:mx-0">
              Learn practical computer skills with{" "}
              <span className="font-semibold text-gray-900">
                job-oriented courses
              </span>{" "}
              designed to build confidence and career readiness.
            </p>

            <div className="mt-8">
              <ActionButtons />
            </div>
          </div>

          {/* RIGHT (Desktop Only) */}
          <div className="hidden lg:flex justify-end">
            <DirectorCard />
          </div>
        </div>

        {/* MOBILE DIRECTOR */}
        <div className="mt-14 lg:hidden">
          <DirectorCard />
        </div>

        {/* SOCIAL + CTA */}
        <div className="mt-14 flex flex-col items-center gap-8 text-center">
          <SocialLinks />

          <a
            href="#contact"
            className="
              px-10 py-3
              rounded-lg
              bg-cyan-800
              text-white
              font-semibold
              hover:bg-cyan-900
              transition
            "
          >
            Enquiry for Admission
          </a>
        </div>
      </div>

      {/* SCROLL DOWN (LARGE SCREENS ONLY) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center text-gray-700">
        <span className="text-xs font-semibold tracking-wide mb-1">
          Explore More
        </span>
        <ChevronDown className="w-6 h-6 animate-bounce" />
      </div>

      {/* SCROLL TO TOP */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed cursor-pointer bottom-6 right-6 z-50 bg-zinc-900 p-3 rounded-full shadow-xl"
        >
          <ChevronUp className="w-5 h-5 text-white" />
        </button>
      )}
    </section>
  );
};

/* -------------------- Director Card -------------------- */
const DirectorCard: React.FC = () => (
  <div className="w-full max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8 text-center">
    <img
      src="/images/Director.webp"
      alt="Director of NewTech"
      width={160}
      height={160}
      loading="eager"
      decoding="async"
      className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover mx-auto mb-4"
    />

    <h3 className="text-lg font-semibold text-gray-900">
      Mr. Satish Pathak
    </h3>
    <p className="text-sm text-gray-600 mb-2">
      Director & Lead Instructor
    </p>

    <p className="text-sm text-gray-700 leading-relaxed">
      20+ years of experience in computer education focused on practical,
      career-oriented training.
    </p>
  </div>
);

/* -------------------- Social Media -------------------- */
const SocialLinks: React.FC = () => (
  <div className="max-w-md flex flex-col items-center gap-3">
    <p className="text-sm sm:text-base text-gray-700 font-medium">
      Stay connected for updates, student achievements, and institute news
    </p>

    <div className="flex gap-4">
      <a
        href="https://www.facebook.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="p-3 rounded-full bg-white border shadow hover:bg-stone-100 transition"
      >
        <Facebook className="w-5 h-5 text-stone-800" />
      </a>

      <Link
        to="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="p-3 rounded-full bg-white border shadow hover:bg-stone-100 transition"
      >
        <Instagram className="w-5 h-5 text-stone-800" />
      </Link>
    </div>
  </div>
);

/* -------------------- Action Buttons -------------------- */
const ActionButtons: React.FC = () => (
  <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
    <Link
      to="/courses"
      className="px-6 py-3 rounded-lg bg-stone-800 text-white font-semibold hover:bg-stone-900 transition"
    >
      Explore Courses
    </Link>

    <Link
      to="/verify-certificate"
      className="px-6 py-3 rounded-lg bg-white border text-stone-800 font-semibold hover:bg-stone-100 transition"
    >
      <ShieldCheck className="inline w-5 h-5 mr-2" />
      Verify Certificate
    </Link>
  </div>
);

export default Hero;
