import { MentorOnly } from "@/components/mentor/mentor-shell";
import { ReviewPage } from "@/components/mentor/review-queue";

export default function Page() {
  return <MentorOnly><ReviewPage /></MentorOnly>;
}
