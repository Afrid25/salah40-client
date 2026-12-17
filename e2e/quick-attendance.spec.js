// Quick attendance on the participants list: one tap, live waqt counts, undo, filter by waqt, locked waqts.
import { expect, test } from "@playwright/test";

const GOOGLE = "https://accounts.google.com/**";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;
const at = (time) => new Date(`${today()}T${time}:00+06:00`).toISOString();
const clock = { fajr: "05:00", sunrise: "06:20", dhuhr: "11:45", asr: "15:30", maghrib: "17:10", isha: "18:30" };
const times = { date: today(), timeZone: "Asia/Dhaka", ...clock, at: Object.fromEntries(Object.entries(clock).map(([k, v]) => [k, at(v)])) };

async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  return page;
}

async function googleSignIn(page, path, email) {
  await page.goto(path);
  await page.unroute(GOOGLE);
  await page.route(GOOGLE, (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const code = Buffer.from(JSON.stringify({ sub: `google-${email}`, email, email_verified: true, name: "G" })).toString("base64url");
    return route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}?${new URLSearchParams({ code, state: asked.get("state") })}` } });
  });
  if (path === "/") await page.getByRole("button", { name: /^Mentor/ }).click();
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page.getByRole("navigation", { name: "Menu" }).first()).toBeAttached();
}

/** The list at a pretend time of day, signed in as the same mentor. */
async function listAt(browser, mentor, time, problems) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 }, storageState: await mentor.context().storageState() });
  await context.addInitScript(() => localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  await page.clock.install({ time: new Date(at(time)) });
  await page.route("**/api/prayer-times?*", (route) => route.fulfill({ json: { success: true, data: times, error: null } }));
  await page.goto("/mentor/participants");
  return page;
}

const row = (page, name) => page.getByRole("listitem").filter({ hasText: name });
const card = (page, prayer) => page.locator(`[data-prayer="${prayer}"]`);
const verified = async (page, prayer) => Number((await card(page, prayer).textContent()).match(/(\d+)\/\d+/)[1]);

test("a mentor records the current waqt in one tap, and can take it back", async ({ browser }) => {
  test.setTimeout(180_000);
  const problems = [];
  const [admin, mentor] = [await person(browser, problems), await person(browser, problems)];

  await test.step("An Admin authorizes a mentor, who adds two children", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await admin.locator('nav a[href="#campaign"]:visible').click();
    const start = admin.getByRole("button", { name: "Start the campaign" });
    await expect(start.or(admin.getByRole("button", { name: "Pause before next cycle" }))).toBeVisible();
    if (await start.isVisible()) {
      await admin.getByLabel("Start date").fill(today());
      await start.click();
    }
    await admin.locator('nav a[href="#mentors"]:visible').click();
    await admin.getByLabel("Name").fill("Quick Mentor");
    await admin.getByLabel("Email").fill("quick.mentor@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(admin.getByRole("listitem").filter({ hasText: "Quick Mentor" })).toBeVisible();

    await googleSignIn(mentor, "/", "quick.mentor@example.com");
    for (const name of ["Quick Alpha", "Quick Beta"]) {
      await mentor.goto("/mentor/add");
      await mentor.getByLabel("Full name").fill(name);
      await mentor.getByLabel("Date of birth").fill(bornAged(11));
      await mentor.getByRole("button", { name: "Next", exact: true }).click();
      await mentor.getByRole("button", { name: "I'll make the login later" }).click();
      await expect(mentor.getByRole("link", { name: "See details" })).toBeVisible();
    }
  });

  const page = await listAt(browser, mentor, "12:00", problems); // Dhuhr began at 11:45
  const quick = (name) => row(page, name).getByRole("button", { name: "Quick attendance · Dhuhr" });
  let before;

  await test.step("The current waqt is highlighted, later ones are locked with their start time", async () => {
    await expect(quick("Quick Alpha")).toBeEnabled();
    await expect(card(page, "DHUHR")).toHaveClass(/ring-primary/);
    await expect(card(page, "ISHA")).toBeDisabled();
    await expect(card(page, "ISHA")).toContainText("6:30 PM");
    before = await verified(page, "DHUHR");
  });

  await test.step("One tap records it at once: green, counted, a toast, no dialog", async () => {
    await quick("Quick Alpha").click();
    await expect(row(page, "Quick Alpha").getByRole("button", { name: "Recorded" })).toBeDisabled();
    await expect(page.getByRole("status")).toContainText("Quick Alpha: Dhuhr recorded");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await verified(page, "DHUHR")).toBe(before + 1);
  });

  await test.step("Undo takes it back, and the count follows", async () => {
    await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
    await expect(quick("Quick Alpha")).toBeEnabled();
    expect(await verified(page, "DHUHR")).toBe(before);
  });

  await test.step("A recorded child stays recorded after a reload", async () => {
    await quick("Quick Alpha").click();
    await expect(row(page, "Quick Alpha").getByRole("button", { name: "Recorded" })).toBeVisible();
    await expect(page.getByRole("status")).toBeVisible();
    await page.reload();
    await expect(row(page, "Quick Alpha").getByRole("button", { name: "Recorded" })).toBeDisabled();
    expect(await verified(page, "DHUHR")).toBe(before + 1);
  });

  await test.step("Tapping a waqt card lists those not yet recorded, and again clears it", async () => {
    await card(page, "DHUHR").click();
    await expect(card(page, "DHUHR")).toHaveAttribute("aria-pressed", "true");
    await expect(row(page, "Quick Beta")).toBeVisible();
    await expect(row(page, "Quick Alpha")).toHaveCount(0);
    await card(page, "DHUHR").click();
    await expect(row(page, "Quick Alpha")).toBeVisible();
  });

  await test.step("Details still opens the participant", async () => {
    await row(page, "Quick Beta").getByRole("link", { name: "Details" }).click();
    await expect(page).toHaveURL(/\/mentor\/participants\/[0-9a-f]{24}$/);
  });
  await page.context().close();

  await test.step("Before Fajr there is no current waqt: the button says what comes next", async () => {
    const early = await listAt(browser, mentor, "04:00", problems);
    await expect(row(early, "Quick Beta").getByRole("button", { name: "Next: Fajr 5:00 AM" })).toBeDisabled();
    await expect(card(early, "FAJR")).toBeDisabled();
    await early.context().close();
  });

  expect(problems).toEqual([]);
});
