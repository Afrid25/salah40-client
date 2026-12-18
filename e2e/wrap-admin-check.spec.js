// The Admin's own sign-in, the guards between Admin and mentor pages, and the Admin screens the
// other files leave out. Named to run last: it uses the people and cycles the earlier files made.
import { expect, test } from "@playwright/test";

const PASSWORD = "admin password one";
const NEW_PASSWORD = "admin password two";
const ADMIN = "admin@example.com";
const MENTOR = "mentor.wrap@example.com";
const GOOGLE = "https://accounts.google.com/**";
const WIDTHS = [320, 375, 768, 1280];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/status of 4\d\d/.test(m.text())) problems.push(m.text());
  });
  return page;
}

async function mentorGoogle(page) {
  await page.goto("/");
  await page.unroute(GOOGLE);
  await page.route(GOOGLE, (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const code = Buffer.from(JSON.stringify({ sub: `google-${MENTOR}`, email: MENTOR, email_verified: true, name: "G" })).toString("base64url");
    return route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}?${new URLSearchParams({ code, state: asked.get("state") })}` } });
  });
  await page.getByRole("button", { name: /^Mentor/ }).click();
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page).toHaveURL(/\/mentor$/);
}

/** Signs the Admin in with email and password. An earlier file left their saved language Bangla. */
async function adminPassword(page, password) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.evaluate(() => fetch("/api/me/language", { method: "PATCH", headers: { "content-type": "application/json" }, body: '{"language":"en"}' }));
  await page.evaluate(() => localStorage.setItem("salah40-lang", "en"));
  await page.reload();
}

/** The link in the last email to someone. Emails go out just after the answer. */
async function lastLink(page, to) {
  await page.waitForTimeout(500);
  const sent = await (await page.request.get("/api/e2e/outbox")).json();
  const url = new URL(/https?:\S+/.exec(sent.findLast((m) => m.to === to).text)[0]);
  return url.pathname + url.hash;
}
const emailsTo = async (page, to) => (await (await page.request.get("/api/e2e/outbox")).json()).filter((m) => m.to === to).length;

async function noSideScroll(page, name) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${name} overflows at ${width}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
}

const go = (page, view) => page.locator(`nav a[href="#${view}"]:visible`).click();
const row = (page, text) => page.getByRole("listitem").filter({ hasText: text });
const dialog = (page) => page.getByRole("dialog");
const heading = (page) => page.getByRole("heading", { level: 1 });

test("the Admin signs in, keeps to their own pages, and every Admin screen works", async ({ browser }) => {
  test.setTimeout(180_000);
  const problems = [];
  const [admin, mentor] = [await person(browser, problems), await person(browser, problems)];

  await test.step("Admin: a password from the forgotten-password email, then the dashboard", async () => {
    await admin.goto("/admin/login");
    await admin.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(admin.getByRole("heading", { name: "Forgot your password?" })).toBeVisible();
    await admin.getByRole("textbox", { name: "Email" }).fill(ADMIN); // Next keeps the page before in the document, hidden
    await admin.getByRole("button", { name: "Send the link" }).click();
    await expect(admin.getByRole("status")).toContainText("If that account exists");
    await admin.goto(await lastLink(admin, ADMIN));
    await admin.getByLabel("New password").fill(PASSWORD);
    await admin.getByRole("button", { name: "Save" }).click();
    await expect(admin.getByRole("status")).toContainText("Your password is changed");
    await adminPassword(admin, PASSWORD);
    await expect(heading(admin)).toHaveText("Overview");
  });

  await test.step("Admin: the figures on the overview are the real ones", async () => {
    const { data: { cycles } } = await (await admin.request.get("/api/cycles")).json();
    const running = cycles.find((c) => c.state === "ACTIVE");
    const people = (await (await admin.request.get(`/api/enrollments?cycleId=${running._id}&limit=1`)).json()).meta.total;
    const mentors = (await (await admin.request.get("/api/admin/mentors?limit=1")).json()).meta.total;
    await expect(admin.locator('main a[href="#people"]').filter({ hasText: "Participants" })).toContainText(String(people));
    await expect(admin.locator('main a[href="#mentors"]').filter({ hasText: "Mentors" })).toContainText(String(mentors));
    await admin.locator("main").getByRole("link", { name: "Authorize a mentor" }).click();
    await expect(admin.getByRole("button", { name: "Authorize a mentor" })).toBeVisible();
  });

  await test.step("Admin: authorizes a mentor, who signs in; a reset email goes to them", async () => {
    await admin.getByLabel("Name").fill("Mentor Wrap");
    await admin.getByLabel("Email").fill(MENTOR);
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(admin.getByRole("status")).toContainText("Email sent");
    await mentorGoogle(mentor);
    await admin.reload();
    const before = await emailsTo(admin, MENTOR);
    await row(admin, "Mentor Wrap").getByRole("button", { name: "Email a password reset" }).click();
    await expect(admin.getByRole("status")).toContainText("Email sent");
    await expect.poll(() => emailsTo(admin, MENTOR)).toBe(before + 1);
  });

  await test.step("Admin: authorizes a mentor with a password, shown once; then replaces it", async () => {
    const EMAIL = "pw.mentor@example.com";
    await admin.getByLabel("Name").fill("Password Mentor");
    await admin.getByLabel("Email").fill(EMAIL);
    await admin.getByRole("button", { name: "Generate" }).click();
    const given = await admin.getByLabel("Password (optional)").inputValue();
    expect(given).toMatch(/^[A-Za-z0-9]{10}$/);
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    const shown = admin.getByRole("dialog", { name: "Mentor's sign-in details" });
    await expect(shown).toContainText("Give these details to the mentor");
    await expect(shown).toContainText(EMAIL);
    await expect(shown).toContainText(given);
    await shown.getByRole("button", { name: "Close", exact: true }).first().click();
    const signInAs = async (password) => {
      const context = await admin.context().browser().newContext();
      const res = await context.request.post("/api/auth/sign-in/email", { data: { email: EMAIL, password }, headers: { origin: "http://localhost:3100", "x-portal": "mentor" } });
      await context.close();
      return res.status();
    };
    expect(await signInAs(given)).toBe(200);
    await row(admin, "Password Mentor").getByRole("button", { name: "Set password" }).click();
    await dialog(admin).getByLabel("Password", { exact: true }).fill("replaced by the admin");
    await dialog(admin).getByRole("button", { name: "Set password" }).click();
    await expect(dialog(admin)).toContainText("replaced by the admin");
    await dialog(admin).getByRole("button", { name: "Close", exact: true }).first().click();
    expect(await signInAs(given)).toBe(401);
    expect(await signInAs("replaced by the admin")).toBe(200);
  });

  await test.step("Guards: a mentor on the Admin login is told, and may sign out to use it", async () => {
    await mentor.goto("/admin/login");
    await expect(mentor.getByRole("status").filter({ hasText: "signed in as a mentor" })).toBeVisible();
    await expect(mentor.getByLabel("Email")).toHaveCount(0);
    await mentor.getByRole("button", { name: "Sign out" }).click();
    await expect(mentor).toHaveURL(/\/admin\/login$/);
    await expect(mentor.getByRole("heading", { name: "Admin login" })).toBeVisible();
    await mentorGoogle(mentor);
    await mentor.goto("/admin/mentors");
    await expect(mentor).toHaveURL(/\/mentor$/);
    await admin.goto("/mentor/verify");
    await expect(admin).toHaveURL(/\/$/);
    await expect(heading(admin)).toHaveText("Overview");
    expect((await mentor.request.get("/api/admin/mentors")).status()).toBe(403);
  });

  await test.step("Mentors: suspending signs them out at once; after revoking, re-authorizing needs a new sign-in", async () => {
    await go(admin, "mentors");
    const line = row(admin, "Mentor Wrap");
    await line.getByRole("button", { name: "Suspend" }).click();
    await dialog(admin).getByRole("button", { name: "Suspend" }).click();
    await expect(line).toContainText("Suspended");
    await mentor.reload();
    await expect(mentor.locator("#sign-in")).toBeVisible();
    await line.getByRole("button", { name: "Reinstate" }).click();
    await expect(line).not.toContainText("Suspended");
    await mentorGoogle(mentor);
    await line.getByRole("button", { name: "Revoke" }).click();
    await dialog(admin).getByLabel("Reason").fill("Wrap-up test");
    await dialog(admin).getByRole("button", { name: "Revoke" }).click();
    await expect(line).toContainText("Revoked");
    await admin.getByLabel("Name").fill("Mentor Wrap");
    await admin.getByLabel("Email").fill(MENTOR);
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(line).not.toContainText("Revoked");
    await mentor.reload();
    await expect(mentor.locator("#sign-in")).toBeVisible(); // the old session ended with the revoke
    await mentorGoogle(mentor);
    await line.getByRole("button", { name: "History" }).click();
    for (const text of ["Revoked", "Reinstated", "Suspended", "Authorized"]) await expect(dialog(admin).getByText(text, { exact: true }).first()).toBeVisible();
    await admin.getByRole("button", { name: "Close", exact: true }).first().click();
  });

  await test.step("Participants: added by, and nickname", async () => {
    await go(admin, "people");
    await admin.getByLabel("Name").fill("Zara Check");
    await admin.getByLabel("Date of birth").fill(`${Number(today().slice(0, 4)) - 10}-01-01`);
    await admin.getByLabel("Mentor").selectOption({ label: "Mentor Wrap" });
    await admin.getByRole("button", { name: "Add participant" }).click();
    await expect(row(admin, "Zara Check")).toContainText("Added by: Mentor Wrap");
    const karim = row(admin, "Karim Ahmed").first();
    await karim.getByRole("button", { name: "Nickname" }).click();
    await dialog(admin).getByLabel(/^Nickname others see/).fill("Bright Star");
    await dialog(admin).getByRole("button", { name: "Save" }).click();
    await karim.getByRole("button", { name: "Nickname" }).click();
    await expect(dialog(admin).getByLabel(/^Nickname others see/)).toHaveValue("Bright Star");
    await dialog(admin).getByRole("button", { name: "Close", exact: true }).first().click();
    await noSideScroll(admin, "admin-people");
  });

  await test.step("Participants: deleting takes two steps, and can be undone", async () => {
    const zara = row(admin, "Zara Check");
    await zara.getByRole("button", { name: "Delete" }).click();
    await dialog(admin).getByRole("button", { name: "Continue" }).click();
    await dialog(admin).getByLabel(/DELETE/).fill("DELETE");
    await dialog(admin).getByLabel("Reason").fill("Wrap-up test");
    await dialog(admin).getByRole("button", { name: "Delete" }).click();
    await expect(zara).toContainText("Deleted");
    await zara.getByRole("button", { name: "Restore" }).click();
    await dialog(admin).getByLabel("Reason").fill("Deleted by mistake");
    await dialog(admin).getByRole("button", { name: "Restore" }).click();
    await expect(zara).not.toContainText("Deleted");
    await expect(zara.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  await test.step("Audit log: filters by action, by who acted and by outcome", async () => {
    await go(admin, "audit");
    const entries = admin.locator("main li");
    await admin.getByLabel("Action").fill("participant_restored");
    await admin.getByLabel("Action").press("Enter");
    await expect(entries).toHaveCount(1);
    await expect(entries.first()).toContainText("PARTICIPANT_RESTORED");
    await admin.getByLabel("Action").fill("");
    await admin.getByLabel("Action").press("Enter");
    await admin.getByLabel("Outcome").selectOption("REFUSED");
    await expect(entries.first()).toContainText("REFUSED");
    await admin.getByLabel("Done by").selectOption("MENTOR");
    await admin.getByLabel("Outcome").selectOption("");
    await expect(entries.first()).toContainText("MENTOR");
    for (const entry of await entries.all()) await expect(entry).toContainText("MENTOR");
    await noSideScroll(admin, "admin-audit");
  });

  await test.step("Results: real names in the ranking, and the results file", async () => {
    await go(admin, "results");
    await expect(admin.getByRole("cell", { name: "Karim Ahmed" }).first()).toBeVisible();
    const [file] = await Promise.all([admin.waitForEvent("download"), admin.getByRole("link", { name: "Download results" }).first().click()]);
    expect(file.suggestedFilename()).toMatch(/^salah40-cycle-\d+\.csv$/);
  });

  await test.step("Results: awards of a running cycle can still change", async () => {
    await expect(admin.getByText("Awards can change until the results are final").first()).toBeVisible();
    const form = admin.locator("form").filter({ has: admin.getByLabel("Award for rank 1") }).first();
    await form.getByLabel("Award for rank 1").fill("Book prize");
    await form.getByRole("button", { name: "Save" }).click();
    await admin.reload();
    await go(admin, "results");
    await expect(admin.getByLabel("Award for rank 1").first()).toHaveValue("Book prize");
  });

  await test.step("Admin: sends themself a test email", async () => {
    await go(admin, "settings");
    await admin.getByRole("button", { name: "Send a test email" }).click();
    await expect(admin.getByRole("status").filter({ hasText: "Sent to" })).toContainText(ADMIN);
  });

  await test.step("Admin: changes their own password and signs out", async () => {
    await go(admin, "settings");
    await admin.getByLabel("Current password").fill(PASSWORD);
    await admin.getByLabel("New password").fill(NEW_PASSWORD);
    await admin.getByRole("button", { name: "Change password" }).click();
    await expect(admin.getByRole("status").filter({ hasText: "Password changed" })).toBeVisible();
    await admin.getByRole("main").getByRole("button", { name: "Sign out" }).click();
    await expect(admin.locator("#sign-in")).toBeVisible(); // signed out for real before the next page loads
    await adminPassword(admin, NEW_PASSWORD);
    await expect(heading(admin)).toHaveText("Overview");
  });

  expect(problems).toEqual([]);
});
