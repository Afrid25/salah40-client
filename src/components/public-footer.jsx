"use client";

import { Globe } from "lucide-react";
import { FacebookIcon, GitHubIcon, LinkedInIcon } from "@/components/brand-icons";
import { buttonVariants } from "@/components/ui/button";
import { useText } from "@/lib/hooks";
import { ORGANIZATION, PARENT_ORGANIZATION } from "@/lib/organization";
import { cn } from "@/lib/utils";

const ORGANIZATION_FACEBOOK = "https://www.facebook.com/profile.php?id=61596996368020";
const DEVELOPER = "MD Afrid Foisal Opu";
const DEVELOPER_BIO = "Full-Stack Web Developer in Progress · CSE Student at IIUC";
const DEVELOPER_LINKS = [
  { icon: Globe, label: "portfolio", href: "https://md-afrid-foisal-opu.xyz" },
  { icon: GitHubIcon, label: "gitHub", href: "https://github.com/Afrid25" },
  { icon: LinkedInIcon, label: "linkedIn", href: "https://www.linkedin.com/in/md-afrid-foisal-opu-0474b8307" },
  { icon: FacebookIcon, label: "facebook", href: "https://www.facebook.com/Afrid09" },
];

function IconLink({ icon: Icon, label, href, variant = "ghost" }) {
  const { t } = useText();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t(label)} title={t(label)} className={cn(buttonVariants({ variant }), "size-11 p-0")}>
      <Icon className="size-5" />
    </a>
  );
}

function Organization() {
  return (
    <div className="flex items-start justify-between gap-4 md:justify-start">
      <div lang="bn">
        <p className="leading-relaxed font-semibold">{ORGANIZATION}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{PARENT_ORGANIZATION}</p>
      </div>
      <IconLink icon={FacebookIcon} label="facebookPage" href={ORGANIZATION_FACEBOOK} variant="outline" />
    </div>
  );
}

/** In English in both languages, as the developer asked. */
function Developer() {
  return (
    <div className="text-sm leading-relaxed text-muted-foreground md:text-right">
      <p lang="en">Developed by <span className="font-medium text-foreground">{DEVELOPER}</span></p>
      <p lang="en" className="text-caption leading-relaxed">{DEVELOPER_BIO}</p>
      {/* Pulled out so the icons, not their padding, line up with the text. */}
      <ul className="-ml-3 flex md:-mr-3 md:ml-0 md:justify-end">
        {DEVELOPER_LINKS.map((link) => <li key={link.label}><IconLink {...link} /></li>)}
      </ul>
    </div>
  );
}

export function PublicFooter() {
  const { t, year } = useText();
  return (
    <footer className="border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="edges mx-auto grid w-full max-w-6xl gap-6 pt-8 pb-4">
        <div className="grid gap-6 md:grid-cols-2">
          <Organization />
          <Developer />
        </div>
        <p className="border-t pt-4 text-center text-caption leading-relaxed text-muted-foreground">© {year()} {t("appName")}</p>
      </div>
    </footer>
  );
}
