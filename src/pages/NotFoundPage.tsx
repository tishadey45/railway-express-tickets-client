import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-2xl font-semibold text-slate-800">Page not found</h1>
      <p className="mt-2 text-slate-500">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-4 inline-block font-medium text-blue-600 hover:underline"
      >
        Go back home
      </Link>
    </section>
  );
}
