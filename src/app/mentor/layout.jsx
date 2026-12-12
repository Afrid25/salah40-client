import { Suspense } from "react";
import { MentorShell } from "@/components/mentor/mentor-shell";
import { Loading } from "@/components/parts";
import { Shell } from "@/components/shell";

/** Every mentor page shares one shell, which knows the path, so it waits for it in Suspense. */
export default function MentorLayout({ children }) {
  return (
    <Suspense fallback={<Shell><Loading /></Shell>}>
      <MentorShell>{children}</MentorShell>
    </Suspense>
  );
}
