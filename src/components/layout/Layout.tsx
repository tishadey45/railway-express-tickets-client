import { Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/site/Navbar";

export function Layout() {
  return (
    <div className="flex flex-col min-h-screen text-white bg-navy">
      <Navbar />
      <main className="flex-1">
        <Outlet />
        <Toaster/>
      </main>
      <Footer />
    </div>
  );
}