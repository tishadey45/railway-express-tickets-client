import { motion, useReducedMotion } from "framer-motion";

import heroImage from "@/assets/Hero.png";
import { TrainSearchForm } from "@/components/site/TrainSearchForm";
import { fadeUp, imageReveal } from "@/lib/motion";

export function Hero() {
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? false : "hidden";

  return (
    <section
      className="overflow-hidden bg-navy text-white"
      aria-labelledby="hero-heading"
    >
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-20 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-stretch lg:gap-14">
          <div className="flex flex-col justify-between gap-10 lg:py-8">
            <div>
              <motion.h1
                id="hero-heading"
                custom={0}
                variants={fadeUp}
                initial={initial}
                animate="visible"
                className="font-heading text-[clamp(2.75rem,6vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
              >
                Your Journey,
                <br />
                Simplified.
              </motion.h1>
              <motion.p
                custom={0.08}
                variants={fadeUp}
                initial={initial}
                animate="visible"
                className="mt-6 max-w-lg text-lg leading-8 text-white/70 md:text-xl"
              >
                Find trains, explore routes, and book your next journey with
                ease.
              </motion.p>
            </div>

            <motion.div
              custom={0.16}
              variants={fadeUp}
              initial={initial}
              animate="visible"
              className="flex items-center gap-4 border-t border-white/15 pt-6"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center border border-lime/50"
              >
                <span className="size-2 bg-lime" />
              </span>
              <p className="max-w-xs text-sm leading-6 text-white/70">
                Departure times in Bangladesh time. Fares in BDT.
              </p>
            </motion.div>
          </div>

          <motion.div
            custom={0.12}
            variants={imageReveal}
            initial={initial}
            animate="visible"
            className="relative min-h-[300px] overflow-hidden border border-white/15 bg-navy md:min-h-[420px] lg:min-h-[520px]"
          >
            <img
              src={heroImage}
              alt="A train waiting at a station platform"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-navy px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-heading text-sm font-semibold tracking-[0.12em]">
                    DAC
                  </span>
                  <span aria-hidden="true" className="flex items-center gap-2">
                    <span className="size-2 rounded-full border border-lime" />
                    <span className="h-px w-10 bg-lime/60" />
                    <span className="size-2 rounded-full bg-lime" />
                  </span>
                  <span className="font-heading text-sm font-semibold tracking-[0.12em]">
                    CTG
                  </span>
                </div>
                <p className="text-xs text-white/70">Dhaka to Chattogram</p>
              </div>
            </div>
          </motion.div>
        </div>

        <TrainSearchForm className="mt-10 md:mt-14" />
      </div>
    </section>
  );
}