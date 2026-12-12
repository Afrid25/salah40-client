"use client";

import { useMentor, WithCycle } from "@/components/mentor/mentor-shell";
import { PageHeader } from "@/components/mentor/page-header";
import { ChangePassword } from "@/components/password-forms";
import { ProfileCard, Settings, SignOutButton } from "@/components/profile";
import { Ranking } from "@/components/ranking";
import { useText } from "@/lib/hooks";

export function RankingPage() {
  const { t } = useText();
  return (
    <>
      <PageHeader title={t("ranking")} />
      <WithCycle>{({ cycle }) => <Ranking cycle={cycle} />}</WithCycle>
    </>
  );
}

/** Who they are, their settings and password, and signing out, all on one page. */
export function ProfilePage() {
  const { t } = useText();
  const { user } = useMentor();
  return (
    <>
      <PageHeader title={t("tabProfile")} />
      <ProfileCard name={user.name} detail={user.email} badge={t("mentor")} />
      <Settings user={user} />
      <ChangePassword />
      <SignOutButton />
    </>
  );
}
