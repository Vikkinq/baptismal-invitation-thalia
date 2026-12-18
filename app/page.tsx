import { Suspense } from "react";
import InvitationFlow from "@/components/InvitationFlow";
import OpeningScreen from "@/components/OpeningScreen";

export default function Home() {
  return (
    <Suspense fallback={<OpeningScreen />}>
      <InvitationFlow />
    </Suspense>
  );
}