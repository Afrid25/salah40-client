"use client";

import { Feed } from "@/components/feed/feed";
import { PageHeader } from "@/components/mentor/page-header";
import { useText } from "@/lib/hooks";

/** A mentor's landing page: the feed. Adding someone is one big button away, at /mentor/add. */
export function MentorHome() {
  const { t } = useText();
  return (
    <>
      <PageHeader title={t("tabHome")} />
      <Feed role="MENTOR" />
    </>
  );
}
