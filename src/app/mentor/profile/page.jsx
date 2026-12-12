import { MentorOnly } from "@/components/mentor/mentor-shell";
import { ProfilePage } from "@/components/mentor/mentor-pages";

export default function Page() {
  return <MentorOnly><ProfilePage /></MentorOnly>;
}
