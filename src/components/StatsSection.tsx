import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "framer-motion";
import { stats } from "../data";

export default function StatsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <section className="select-none relative py-20 bg-gradient-to-br from-stone-700 via-stone-800 to-stone-900 overflow-hidden">
        {/* Animated background pattern */}
        {!reduceMotion && (
          <m.div
            className="absolute inset-0 opacity-15"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 22,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "linear",
            }}
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        )}

        {/* Soft floating glows (same language as Contact) */}
        {!reduceMotion && (
          <>
            <m.div
              aria-hidden
              className="absolute -top-32 -left-32 w-[32rem] h-[32rem] bg-stone-500/30 rounded-full blur-[180px]"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            <m.div
              aria-hidden
              className="absolute -bottom-32 -right-32 w-[32rem] h-[32rem] bg-stone-400/20 rounded-full blur-[180px]"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <m.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.1 }}
                whileHover={
                  reduceMotion ? undefined : { scale: 1.05, y: -6 }
                }
                className="
                  text-center
                  bg-white/10 backdrop-blur-lg
                  rounded-2xl p-7
                  border border-white/15
                  shadow-lg
                "
              >
                <stat.icon className="w-10 h-10 lg:w-12 lg:h-12 mx-auto text-stone-100 mb-4" />

                <m.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: index * 0.1 + 0.2,
                    type: "spring",
                    stiffness: 120,
                  }}
                  className="text-2xl lg:text-3xl font-extrabold text-stone-50 mb-2"
                >
                  {stat.value}
                </m.div>

                <div className="text-stone-200/80 text-md font-semibold tracking-wide">
                  {stat.label}
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
