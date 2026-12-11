"use client";

import { SignIn } from "@/components/auth";
import { Shell } from "@/components/shell";

const ADMIN_ONLY = ["ADMIN"];

/** Deliberately linked from nowhere. The server decides who may enter; this only offers the form. */
export default function Page() {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload loads the new session
  const enter = () => window.location.assign("/");
  return (
    <Shell>
      <div className="mx-auto w-full max-w-md py-4"><SignIn types={ADMIN_ONLY} onDone={enter} /></div>
    </Shell>
  );
}
