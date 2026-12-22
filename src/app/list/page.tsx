import type { Metadata } from "next";
import ListApp from "@/components/ListApp";
import { Footer, Nav, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "Join the Plumps list" };

export default function ListPage() {
  return (
    <main className="night relative overflow-x-clip">
      <div aria-hidden className="stars pointer-events-none absolute inset-0" />
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      <Notice />
      <Nav />
      <ListApp />
      <Footer />
    </main>
  );
}
