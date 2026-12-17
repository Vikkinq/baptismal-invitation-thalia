import { Suspense } from "react";
import InvitationFlow from "@/components/InvitationFlow";

function LoadingShell() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream">
      <p className="font-serif text-lg text-rose">Loading&hellip;</p>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingShell />}>
      <InvitationFlow />
    </Suspense>
  );
}