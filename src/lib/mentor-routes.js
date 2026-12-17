import { ClipboardCheck, House, Trophy, UserPlus, UserRound, Users } from "lucide-react";

export const MENTOR_HOME = "/mentor"; // the feed
export const ADD = "/mentor/add";
export const PARTICIPANTS = "/mentor/participants";
export const participantPath = (enrollmentId) => `${PARTICIPANTS}/${enrollmentId}`;
export const VERIFY = "/mentor/verify";
export const verifyPath = (enrollmentId) => `${VERIFY}/${enrollmentId}`;

// `hasChildren`: pages below it count as this tab, as a participant's details count as the list
// and their review counts as Verify.
export const MENTOR_TABS = [
  { id: "home", href: MENTOR_HOME, icon: House, label: "tabHome" },
  { id: "add", href: ADD, icon: UserPlus, label: "navAdd" },
  { id: "participants", href: PARTICIPANTS, icon: Users, label: "participants", hasChildren: true },
  { id: "verify", href: VERIFY, icon: ClipboardCheck, label: "tabVerify", hasChildren: true },
  { id: "ranking", href: "/mentor/ranking", icon: Trophy, label: "ranking" },
  { id: "profile", href: "/mentor/profile", icon: UserRound, label: "tabProfile" },
];

/** The tab a path belongs to, if any. */
export const tabFor = (path) =>
  MENTOR_TABS.find((tab) => path === tab.href || (tab.hasChildren && path.startsWith(`${tab.href}/`)));

// Old bookmarks and installed apps may still open /#verify and the like.
const OLD_VIEWS = { add: ADD, verify: VERIFY, ranking: "/mentor/ranking", profile: "/mentor/profile", settings: "/mentor/profile", home: PARTICIPANTS };

/** Where a mentor arriving at / belongs. */
export const mentorLanding = (hash) => OLD_VIEWS[hash.replace(/^#/, "")] ?? MENTOR_HOME;
