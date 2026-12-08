import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { TrainFront } from "lucide-react";

import { footerReveal } from "@/lib/motion";

const footerLinks = [
  { to: "/", label: "Home" },
  { to: "/#search", label: "Find trains" },
  { to: "/#route-preview", label: "Your route" },
];

export function Footer() {
  const reduceMotion = useReducedMotion();

  return (
    <footer className="border-t border-white/10 bg-navy text-white">
      <motion.div
        variants={footerReveal}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="mx-auto max-w-6xl px-5 py-12 md:px-8"
      >
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="relative grid size-9 shrink-0 place-items-center rounded-[2px] bg-white text-navy">
                <TrainFront
                  className="size-5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -bottom-1 size-2 bg-lime"
                />
              </span>
              <span>
                <span className="block font-heading text-lg font-bold leading-tight tracking-tight">
                  Railway Express
                </span>
                <span className="block text-xs text-white/60">
                  Train tickets in Bangladesh
                </span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Find trains, explore routes, and book your next journey with ease.
            </p>
          </div>

          <nav aria-label="Footer" className="md:justify-self-end">
            <p className="font-heading text-sm font-semibold tracking-[0.12em] text-white/80">
              Explore
            </p>
            <ul className="mt-4 space-y-3">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} Railway Express. All rights reserved.
          </p>
        </div>
      </motion.div>
    </footer>
  );
}