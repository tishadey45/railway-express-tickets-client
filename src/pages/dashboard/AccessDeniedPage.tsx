import { Link } from "react-router-dom";

export function AccessDeniedPage() {
  return (
    <section className="mx-auto w-full max-w-xl rounded-lg border border-navy/10 bg-white p-8 text-center shadow-sm">
      <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-blue">
        403
      </p>
      <h1 className="mt-2 font-heading text-2xl font-semibold text-navy">
        Access denied
      </h1>
      <p className="mt-2 text-sm text-navy/60">
        Your account does not have permission to view this page.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-md border border-blue bg-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
      >
        Back to home
      </Link>
    </section>
  );
}