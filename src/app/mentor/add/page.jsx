import { MentorOnly } from "@/components/mentor/mentor-shell";
import { AddParticipantPage } from "@/components/mentor/add-participant";

export default function Page() {
  return <MentorOnly><AddParticipantPage /></MentorOnly>;
}
