import type { Metadata } from "next";
import { NotFoundLinks } from "./components/NotFoundLinks";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
  // Without this, every missing page would name the home page as its canonical.
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-6 py-24 text-black">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-500">Error 404</p>
      <h1 className="mt-3 text-center font-syne text-3xl font-extrabold tracking-tight sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-center text-sm text-zinc-600 sm:text-base">
        This page doesn&apos;t exist or has moved. Try one of these instead:
      </p>
      <NotFoundLinks />
    </main>
  );
}
