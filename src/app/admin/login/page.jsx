"use client";

import { useEffect } from "react";
import { AdminSignIn, useMe } from "@/components/auth";
import { Loaded } from "@/components/parts";
import { Shell } from "@/components/shell";

/** Deliberately linked from nowhere. The server decides who may enter; this only offers the form. */
export default function Page() {
  const me = useMe();
  const isSignedIn = Boolean(me.data);
  useEffect(() => {
    if (isSignedIn) window.location.replace("/");
  }, [isSignedIn]);
  return (
    <Shell>
      <div className="mx-auto w-full max-w-md py-4">
        <Loaded from={me}>{(user) => !user && <AdminSignIn onDone={me.reload} />}</Loaded>
      </div>
    </Shell>
  );
}
