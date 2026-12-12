import { Suspense } from "react";
import { ParticipantReview } from "@/components/mentor/review-participant";
import { MentorOnly } from "@/components/mentor/mentor-shell";
import { Loading } from "@/components/parts";

/** The id is only known per request, so it is read inside Suspense. The server checks it is enrolled. */
export default function Page({ params }) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ id }) => <MentorOnly><ParticipantReview key={id} enrollmentId={id} /></MentorOnly>)}
    </Suspense>
  );
}
