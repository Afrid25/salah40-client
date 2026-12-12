import { redirect } from "next/navigation";

/**
 * The Admin dashboard lives at /, which sends each person to their own home: the Admin to the
 * dashboard, a mentor to /mentor, a child to theirs. Only /admin/login is a page of its own.
 */
export default function Page() {
  redirect("/");
}
