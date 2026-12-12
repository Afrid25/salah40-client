import { MentorOnly } from "@/components/mentor/mentor-shell";
import { ParticipantListPage } from "@/components/mentor/participant-list";

export default function Page() {
  return <MentorOnly><ParticipantListPage /></MentorOnly>;
}
