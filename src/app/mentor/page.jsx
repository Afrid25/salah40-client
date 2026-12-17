import { MentorOnly } from "@/components/mentor/mentor-shell";
import { MentorHome } from "@/components/mentor/mentor-home";

export default function Page() {
  return <MentorOnly><MentorHome /></MentorOnly>;
}
