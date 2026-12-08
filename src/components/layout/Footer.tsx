export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 text-sm text-slate-500">
        © {new Date().getFullYear()} Railway Express Tickets
      </div>
    </footer>
  );
}
