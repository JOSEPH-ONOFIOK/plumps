import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CLAIM_PUBLIC } from "@/lib/claim";
import { isAdmin } from "@/lib/server/admin";
import ClaimApp from "@/components/Claim";
import { Footer, Nav, Notice } from "@/components/ui";

export const metadata: Metadata = {
  title: "Plumps holder claim",
  robots: CLAIM_PUBLIC ? undefined : { index: false, follow: false },
  description: "Hold an NFT from a partner Robinhood Chain community? Claim a free Plumps mint spot.",
};

// Hidden until CLAIM_PUBLIC: only a signed-in admin sees it. The check reads the admin
// cookie, so it runs per request, inside Suspense.
async function Gate({ children }: { children: React.ReactNode }) {
  if (!CLAIM_PUBLIC && !(await isAdmin())) notFound();
  return children;
}

export default function ClaimPage() {
  return (
    <Suspense fallback={null}>
      <Gate>
        <main className="night relative overflow-x-clip">
          <div aria-hidden className="stars pointer-events-none absolute inset-0" />
          <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
          <Notice />
          <Nav />
          <ClaimApp />
          <Footer />
        </main>
      </Gate>
    </Suspense>
  );
}
