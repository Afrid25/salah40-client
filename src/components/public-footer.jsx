"use client";

import { ExternalLink } from "lucide-react";
import { useText } from "@/lib/hooks";

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61596996368020";

export function PublicFooter() {
  const { t } = useText();
  return (
    <footer className="flex justify-center border-t pt-2">
      <a
        href={FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 leading-relaxed font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        {t("followFacebook")}
        <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">{t("opensNewTab")}</span>
      </a>
    </footer>
  );
}
