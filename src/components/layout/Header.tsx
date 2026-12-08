import { Link } from "react-router-dom";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-lg font-semibold text-slate-900">
          Railway Express Tickets
        </Link>
        <span className="text-sm text-slate-500">Railbondhu</span>
      </div>
    </header>
  );
}
