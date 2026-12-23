import type { Metadata } from "next";
import ClaimApp from "@/components/Claim";
import { Footer, Nav, Notice } from "@/components/ui";

export const metadata: Metadata = {
  title: "Plumps holder claim",
  description: "Hold an NFT from a partner Robinhood Chain community? Claim a free Plumps mint spot.",
};

export default function ClaimPage() {
  return (
    <main className="night relative overflow-x-clip">
      <div aria-hidden className="stars pointer-events-none absolute inset-0" />
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      <Notice />
      <Nav />
      <ClaimApp />
      <Footer />
    </main>
  );
}
