import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, TrainFront, X } from "lucide-react";

import { navbarReveal } from "@/lib/motion";

const links = [
  { to: "/#search", label: "Find trains" },
  { to: "/#route-preview", label: "Your route" },
];

const actionLinkClasses =
  "flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

const signInClasses =
  "border border-blue bg-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy text-white">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-lime/70"
      />
      <motion.div
        variants={navbarReveal}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-6 px-5 md:px-8"
      >
        <Link
          to="/"
          className="flex min-w-0 items-center gap-3 rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
        >
          <span className="relative grid size-9 shrink-0 place-items-center rounded-[2px] bg-white text-navy">
            <TrainFront className="size-5" strokeWidth={2} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-1 -bottom-1 size-2 bg-lime"
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-lg font-bold leading-tight tracking-tight">
              Railway Express
            </span>
            <span className="block truncate text-xs text-white/60">
              Train tickets in Bangladesh
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className={actionLinkClasses}>
              {link.label}
            </Link>
          ))}

          {/* Placeholder only: authentication is not implemented in this phase. */}
          <button type="button" className={signInClasses}>
            Sign in
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-10 shrink-0 place-items-center border border-white/25 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </motion.div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile"
        hidden={!menuOpen}
        className="border-t border-white/10 bg-navy px-5 pb-5 pt-2 md:hidden"
      >
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => setMenuOpen(false)}
            className="block border-b border-white/10 py-3 text-sm font-medium text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            {link.label}
          </Link>
        ))}

        {/* Placeholder only: authentication is not implemented in this phase. */}
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="mt-4 inline-block border border-blue bg-blue px-4 py-2 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          Sign in
        </button>
      </nav>
    </header>
  );
}