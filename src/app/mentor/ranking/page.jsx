import { MentorOnly } from "@/components/mentor/mentor-shell";
import { RankingPage } from "@/components/mentor/mentor-pages";

export default function Page() {
  return <MentorOnly><RankingPage /></MentorOnly>;
}
