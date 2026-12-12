import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="container-x flex min-h-dvh flex-col justify-center pt-24">
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-step-5">Nothing on this side.</h1>
      <p className="mt-6 max-w-md text-muted">That page doesn&apos;t exist. Pick a side from the hub instead.</p>
      <Link href="/" className="mt-10 w-fit rounded-full bg-fg px-6 py-3 font-medium text-bg">
        Back to the hub
      </Link>
    </section>
  );
}
