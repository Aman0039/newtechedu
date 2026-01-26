import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import { features } from "../data";

export default function FeaturesSection() {
  const reduceMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="features"
        aria-labelledby="features-heading"
        className="
          relative py-24 overflow-hidden select-none
          bg-gradient-to-br from-stone-400/30 via-stone-200/40 to-stone-300/30
        "
      >
        {/* Dynamic blobs – same language as Contact */}
        {!reduceMotion && (
          <>
            <m.div
              aria-hidden
              className="
                absolute -top-32 -left-32
                w-[32rem] h-[32rem]
                bg-stone-300/40
                rounded-full blur-[160px]
              "
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            <m.div
              aria-hidden
              className="
                absolute -bottom-32 -right-32
                w-[32rem] h-[32rem]
                bg-stone-400/30
                rounded-full blur-[160px]
              "
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          {/* Header */}
          <m.header
            id="features-heading"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="text-center mb-20"
          >
            <span className="inline-block px-4 py-2 mb-4 rounded-full bg-stone-300/80 text-stone-700 font-semibold">
              Why Choose Us
            </span>

             <p className="text-lg md:text-xl text-stone-600 max-w-2xl mb-4 mx-auto">
              Experience quality education with practical training and
              industry-relevant curriculum.
            </p>

            <h2 className="text-4xl md:text-5xl font-extrabold text-stone-900 mb-1">
              What Makes Us{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-700 to-stone-700">
                Different
              </span>
            </h2>

          </m.header>

          {/* Features grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {features.map((feature) => (
              <m.article
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                tabIndex={0}
                className="
                  group h-full rounded-3xl p-8
                  bg-white/80 backdrop-blur-md
                  border border-stone-200
                  shadow-md hover:shadow-xl
                  focus:outline-none
                  focus-visible:ring-2 focus-visible:ring-stone-400
                  transition-all
                "
              >
                <div className="
                  w-16 h-16 mb-6 rounded-2xl
                  flex items-center justify-center
                  bg-gradient-to-br from-stone-700 to-stone-900
                  shadow-md
                  transition-transform duration-300
                  group-hover:scale-105
                ">
                  <feature.icon className="w-8 h-8 text-stone-100" />
                </div>

                <h3 className="text-xl font-bold text-stone-900 mb-3">
                  {feature.title}
                </h3>

                <p className="text-stone-600 leading-relaxed">
                  {feature.description}
                </p>

                <div
                  aria-hidden
                  className="
                    mt-6 h-1 w-full rounded-full
                    bg-gradient-to-r from-stone-400 to-stone-600
                    scale-x-0 group-hover:scale-x-100
                    transition-transform duration-300 origin-left
                  "
                />
              </m.article>
            ))}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
