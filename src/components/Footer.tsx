import { motion } from "framer-motion";
import { LaptopMinimal, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="bg-stone-900 border-t border-stone-800"
    >
      <div className="select-none max-w-7xl mx-auto px-6 py-4 md:py-5">
        {/* Top */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-stone-800">
              <LaptopMinimal className="h-3.5 w-3.5 text-stone-200" />
            </div>

            <div className="leading-tight">
              <h2 className="text-md font-semibold tracking-wide text-stone-100">
                NewTech
              </h2>
              <p className="text-sm tracking-wide text-stone-400">
                Computer Education Center
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-1.5 md:justify-self-end text-sm text-stone-400">
            <div className="flex items-start gap-1.5">
              <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
              <span>
                New Anumandal, Sansa Raod, punchdev Mandir
                <br />
                 Daudnagar Aurangabad (Bihar), Pin Code - 824143
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Phone className="h-3 w-3 shrink-0" />
              <span>+91 9973146615 , +91 8544468241</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-3 h-px w-full bg-stone-800/70" />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-1.5 text-xs text-stone-500">
          <p>© 2026 NewTech</p>

          <div className="flex gap-3">
            <a href="#" className="hover:text-stone-200 transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-stone-200 transition-colors">
              Terms
            </a>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
