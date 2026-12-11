import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { LogOut, Menu, TrainFront, X } from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { navbarReveal } from "@/lib/motion";

const links = [
  { to: "/booking", label: "Find trains" },
  { to: "/#route-preview", label: "Your route" },
];

const actionLinkClasses =
  "flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

const signInClasses =
  "border border-blue bg-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

const signUpLinkClasses =
  "text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

const signOutClasses =
  "flex items-center gap-2 border border-white/25 px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-not-allowed disabled:opacity-60";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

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

  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Could not sign out. Please try again.");
        return;
      }
      setMenuOpen(false);
      navigate("/", { replace: true });
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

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

          {isPending ? null : user ? (
            <div className="flex items-center gap-4 border-l border-white/15 pl-6">
              <Link to="/dashboard" className={actionLinkClasses}>
                Dashboard
              </Link>
              <span className="hidden max-w-36 truncate text-sm font-medium text-white/90 lg:block">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className={signOutClasses}
              >
                <LogOut className="size-4" aria-hidden="true" />
                {signingOut ? "Signing out..." : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/sign-up" className={signUpLinkClasses}>
                Sign up
              </Link>
              <Link to="/sign-in" className={signInClasses}>
                Sign in
              </Link>
            </div>
          )}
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

        {isPending ? null : user ? (
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="truncate text-sm font-medium text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-white/60">{user.email}</p>
            <Link
              to="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="mt-3 block rounded-md border border-white/10 px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className={`mt-3 w-full justify-center ${signOutClasses}`}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {signingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            <Link
              to="/sign-in"
              onClick={() => setMenuOpen(false)}
              className={`inline-block text-center ${signInClasses}`}
            >
              Sign in
            </Link>
            <Link
              to="/sign-up"
              onClick={() => setMenuOpen(false)}
              className={signUpLinkClasses}
            >
              Sign up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}