import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { TrainFront } from "lucide-react";

import heroImage from "@/assets/Hero.png";
import { fadeUp } from "@/lib/motion";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Split-screen shell for the Sign In and Sign Up pages.
 * Presentation only — the form logic lives in the page components.
 */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? false : "hidden";

  return (
    <section className="bg-cloud text-navy lg:grid lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative overflow-hidden bg-navy px-5 py-10 text-white md:px-10 md:py-14 lg:flex lg:flex-col lg:justify-between lg:gap-12">
        <motion.div
          variants={fadeUp}
          initial={initial}
          animate="visible"
          className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-lg"
        >
          <Link
            to="/"
            className="flex items-center gap-3 rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
          >
            <span className="relative grid size-9 shrink-0 place-items-center rounded-[2px] bg-white text-navy">
              <TrainFront className="size-5" strokeWidth={2} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-1 -bottom-1 size-2 bg-lime"
              />
            </span>
            <span className="text-left">
              <span className="block font-heading text-base font-bold leading-tight tracking-tight">
                Railway Express
              </span>
              <span className="block text-xs text-white/60">
                Train tickets in Bangladesh
              </span>
            </span>
          </Link>

          <h2 className="mt-7 font-heading text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            Your journey starts here.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/70">
            Find trains, explore routes, and book your next journey with ease.
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial={initial}
          animate="visible"
          custom={0.08}
          className="mx-auto mt-8 w-full max-w-md lg:mx-0 lg:mt-0 lg:max-w-lg"
        >
          {/* Image is hidden on the smallest screens to keep the form reachable. */}
          <div className="hidden overflow-hidden rounded-md border border-white/15 sm:block">
            <img
              src={heroImage}
              alt="A train waiting at a station platform"
              className="h-40 w-full object-cover object-center md:h-48 lg:h-56"
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-heading text-xs font-semibold tracking-[0.12em]">
                DAC
              </span>
              <span aria-hidden="true" className="flex items-center gap-2">
                <span className="size-2 rounded-full border border-lime" />
                <span className="h-px w-8 bg-lime/60 sm:w-12" />
                <span className="size-2 rounded-full bg-lime" />
              </span>
              <span className="font-heading text-xs font-semibold tracking-[0.12em]">
                CTG
              </span>
            </div>
            <p className="text-xs text-white/60">Fares in BDT</p>
          </div>
        </motion.div>
      </aside>

      {/* Form panel */}
      <div className="flex items-center justify-center px-5 py-12 md:px-10 md:py-16">
        <div className="w-full max-w-md">
          <motion.div
            variants={fadeUp}
            initial={initial}
            animate="visible"
            className="rounded-lg border border-navy/10 bg-white p-6 shadow-xl sm:p-8"
          >
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-navy/60">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </motion.div>

          <p className="mt-6 text-center text-sm text-navy/70">{footer}</p>
        </div>
      </div>
    </section>
  );
}