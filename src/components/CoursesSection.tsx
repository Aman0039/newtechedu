import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import {
  Clock,
  CheckCircle2,
  Sparkles,
  Home,
} from "lucide-react";
import { Link } from "react-router-dom";
import { courseDetails } from "../data";

export default function CoursesSection() {
  const reduceMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <section
        className="
          relative overflow-hidden select-none
          py-24 md:py-32
          bg-gradient-to-br
          from-stone-500/20 via-stone-300/10 to-stone-400/20
        "
      >
        <div className="max-w-7xl mx-auto px-6">
          {/* ===== Header ===== */}
          <m.header
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="text-center mb-20"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-stone-800 to-stone-600">
              New{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-stone-800 to-stone-600">
                Tech
              </span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-stone-600 max-w-3xl mx-auto">
              Learn practical computer skills with industry-relevant courses
              designed for real career growth.
            </p>

            <div className="mt-16 flex justify-center">
              <div className="flex flex-col items-center gap-3">
                <h2 className="text-3xl md:text-4xl font-bold text-gradient-to-r from-stone-800 to-stone-600">
                  Explore Our Courses
                </h2>
                <div className="h-1 w-28 rounded-full bg-gradient-to-r from-rose-700/90 to-rose-500/80" />
              </div>
            </div>

            {/* ===== Course Image ===== */}
            <div className="mt-14 flex justify-center">
              <img
                src="/images/bgimg.webp"
                alt="Computer training courses"
                loading="lazy"
                width={720}
                height={420}
                className="rounded-3xl shadow-lg object-cover max-w-full"
              />
            </div>
          </m.header>

          {/* ===== Courses Grid ===== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
            {courseDetails.map((course) => {
              const isFeatured = course.title === "Tally & GST";
              const isPopular = course.title === "ADCA+";

              return (
                <Link
                  key={course.title}
                  to="/courses"
                  className="group block focus:outline-none"
                >
                  <m.article
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    whileHover={reduceMotion ? undefined : { y: -8 }}
                    className="
                      relative h-full
                      rounded-3xl
                      bg-white
                      border border-stone-200
                      shadow-md hover:shadow-xl
                      transition-shadow
                      overflow-hidden
                      focus-visible:ring-2 focus-visible:ring-rose-400
                    "
                  >
                    {/* 🔹 Badges */}
                    {(isFeatured || isPopular) && (
                      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end">
                        {isFeatured && (
                          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-semibold shadow-sm">
                            <Sparkles className="w-3 h-3" />
                            Featured Course
                          </div>
                        )}

                        {isPopular && (
                          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-sm">
                            <Sparkles className="w-3 h-3" />
                            Popular Course
                          </div>
                        )}
                      </div>
                    )}

                    <div className="h-28 flex items-center px-6">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-stone-700 to-stone-900 shadow-md">
                        <course.icon className="w-10 h-10 text-white" />
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-stone-900">
                          {course.title}
                        </h3>

                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 text-stone-900 text-xs font-semibold">
                          <Clock className="w-3 h-3" />
                          {course.duration}
                        </span>
                      </div>

                      <p className="text-stone-700 mb-5 leading-relaxed">
                        {course.description}
                      </p>

                      <div className="space-y-2 mb-5">
                        {course.topics.map((topic) => (
                          <div
                            key={topic}
                            className="flex items-center gap-2 text-sm text-stone-800"
                          >
                            <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>{topic}</span>
                          </div>
                        ))}
                      </div>

                      {/* 🔹 Career & Future */}
                      <div className="pt-4 border-t border-stone-200">
                        <p className="text-sm text-stone-600 leading-relaxed">
                          <span className="font-semibold text-stone-800">
                            Career & Future:
                          </span>{" "}
                          {course.careerFuture}
                        </p>
                      </div>
                    </div>
                  </m.article>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ===== Fixed Go To Home Button ===== */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <Link to="/">
            <button
              className="
                inline-flex items-center gap-2
                px-5 py-2.5
                rounded-full
                bg-stone-700
                text-white
                text-sm font-semibold
                shadow-md cursor-pointer
                hover:bg-stone-900
                focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400
                transition-colors
              "
            >
              <Home className="w-4 h-4" />
              Go to Home
            </button>
          </Link>
        </div>
      </section>
    </LazyMotion>
  );
}
