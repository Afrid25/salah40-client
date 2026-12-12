import { Suspense } from "react";
import { ParticipantDetail } from "@/components/mentor/participant-detail";
import { MentorOnly } from "@/components/mentor/mentor-shell";
import { Loading } from "@/components/parts";

/** The id is only known per request, so it is read inside Suspense. The server checks it is enrolled. */
export default function Page({ params }) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ id }) => <MentorOnly><ParticipantDetail key={id} enrollmentId={id} /></MentorOnly>)}
    </Suspense>
  );
}
