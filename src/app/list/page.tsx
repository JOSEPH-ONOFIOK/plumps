import type { Metadata } from "next";
import ListApp from "@/components/ListApp";
import { Footer, Nav, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "Join the Plumps list" };

export default function ListPage() {
  return (
    <main className="on-green overflow-x-clip bg-green">
      <Notice />
      <Nav />
      <ListApp />
      <Footer />
    </main>
  );
}
