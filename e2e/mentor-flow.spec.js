// The mentor's three levels: add a participant, find them in the list, and work on their page.
// Every active mentor sees everyone enrolled, so counts are read first and checked as they grow.
import { expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery";
const API = "http://127.0.0.1:4100/api";
const GOOGLE = "https://accounts.google.com/**";
const WIDTHS = [320, 375, 768, 1280];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;

async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => m.type() === "error" && !/status of 4\d\d/.test(m.text()) && problems.push(m.text()));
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

const goTo = (page, path) => page.locator(`nav a[href="${path}"]:visible`).click();
const section = (page, name) => page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name, exact: true }).click();
const title = (page) => page.getByRole("heading", { level: 1 });
const next = (page) => page.getByRole("button", { name: "Next", exact: true }).click();
const bangla = (n) => new Intl.NumberFormat("bn-BD").format(n);
/** The number on the Add page's "All participants (N)" link. */
const listed = async (page) => Number((await page.getByRole("link", { name: /^All participants \(\d+\)$/ }).textContent()).match(/\((\d+)\)/)[1]);

async function details(page, name, age) {
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Date of birth").fill(bornAged(age));
}

async function noOverflow(page, name) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${name} overflows at ${width}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 375, height: 800 });
}

test("a mentor adds, finds and opens participants", async ({ browser }) => {
  test.setTimeout(180_000);
  const problems = [];
  const [admin, mentor, other] = [await person(browser, problems), await person(browser, problems), await person(browser, problems)];
  let otherChild;
  let before; // everyone in the cycle when this mentor arrives

  await test.step("The Admin makes sure a cycle runs and authorizes two mentors", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await admin.locator('nav a[href="#campaign"]:visible').click();
    const start = admin.getByRole("button", { name: "Start the campaign" });
    await expect(start.or(admin.getByRole("button", { name: "Pause before next cycle" }))).toBeVisible();
    if (await start.isVisible()) {
      await admin.getByLabel("Start date").fill(today());
      await start.click();
    }
    await admin.locator('nav a[href="#mentors"]:visible').click();
    for (const [name, email] of [["Flow Mentor", "flow.mentor@example.com"], ["Other Mentor", "other.mentor@example.com"]]) {
      await admin.getByLabel("Name").fill(name);
      await admin.getByLabel("Email").fill(email);
      await admin.getByRole("button", { name: "Authorize a mentor" }).click();
      await expect(admin.getByRole("listitem").filter({ hasText: name })).toBeVisible();
    }
  });

  await test.step("Another mentor adds a child", async () => {
    await googleSignIn(other, "/", "other.mentor@example.com");
    await details(other, "Other Child", 12);
    await next(other);
    await other.getByRole("button", { name: "I'll make the login later" }).click();
    otherChild = await other.getByRole("link", { name: "See details" }).getAttribute("href");
    expect(otherChild).toMatch(/^\/mentor\/participants\/[0-9a-f]{24}$/);
  });

  await test.step("Signing in lands on Add participant", async () => {
    await googleSignIn(mentor, "/", "flow.mentor@example.com");
    await expect(mentor).toHaveURL(/\/mentor$/);
    await expect(title(mentor)).toHaveText("Add participant");
    before = await listed(mentor);
    expect(before).toBeGreaterThanOrEqual(1); // the other mentor's child counts too
    await expect(mentor.locator('nav a[aria-current="page"]:visible')).toHaveText("Add");
  });

  await test.step("Step 1 says what is missing, and previews eligibility", async () => {
    await next(mentor);
    await expect(mentor.getByText("Enter their name.")).toBeVisible();
    await expect(mentor.getByText("Enter a valid date of birth.")).toBeVisible();
    await details(mentor, "Nadia Rahman", 5);
    await expect(mentor.getByText("Not eligible for the campaign")).toBeVisible();
    await mentor.getByLabel("Date of birth").fill(bornAged(11));
    await expect(mentor.getByText("Campaign participant (ages 7–15)")).toBeVisible();
    await noOverflow(mentor, "add-step-1");
    await next(mentor);
  });

  await test.step("Step 2 makes the login, and the username is shown once", async () => {
    await expect(mentor.getByText("Don't use their full name.")).toBeVisible();
    await mentor.getByLabel("Username", { exact: true }).fill("nadia.flow");
    await mentor.getByLabel("Password", { exact: true }).fill("short");
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByText("The password needs at least 8 characters.")).toBeVisible();
    await expect(mentor.getByRole("checkbox")).toHaveCount(0); // no consent tick (BR-62)
    await mentor.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await mentor.getByRole("button", { name: "Show password" }).click();
    await expect(mentor.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
    await noOverflow(mentor, "add-step-2");
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByRole("heading", { name: "Added" })).toBeVisible();
    await expect(mentor.getByRole("main")).toContainText("nadia.flow");
    await expect(mentor.getByRole("main")).not.toContainText(PASSWORD);
    await expect(mentor.getByRole("link", { name: `All participants (${before + 1})` })).toBeVisible();
    await noOverflow(mentor, "add-success");
  });

  let nadia;
  await test.step("Their page shows the right person, and attendance can be recorded", async () => {
    await mentor.getByRole("link", { name: "See details" }).click();
    await expect(mentor).toHaveURL(/\/mentor\/participants\/[0-9a-f]{24}$/);
    nadia = new URL(mentor.url()).pathname;
    await expect(title(mentor)).toHaveText("Nadia Rahman");
    await expect(mentor.getByRole("main")).toContainText("@nadia.flow");
    await expect(mentor.getByRole("main")).toContainText(/Day \d+ of \d+/);
    await expect(mentor.getByRole("heading", { name: "Next milestone" })).toBeVisible();
    await expect(mentor.locator('nav[aria-label="Menu"] a[aria-current="page"]')).toContainText("Participants");
    await section(mentor, "Attendance");
    await expect(mentor).toHaveURL(/#attendance$/);
    const asr = mentor.getByRole("listitem").filter({ hasText: "Asr" });
    await asr.getByRole("button", { name: "Record" }).click();
    await mentor.getByRole("button", { name: "Home or elsewhere" }).click();
    const saved = mentor.getByRole("dialog", { name: "Alhamdulillah! Attendance saved" });
    for (const text of ["Nadia Rahman", "Asr", "At home", "Verified"]) await expect(saved).toContainText(text);
    await saved.getByRole("button", { name: "OK" }).click();
    await expect(saved).toBeHidden();
    await expect(asr).toContainText("Verified");
    await noOverflow(mentor, "detail-attendance");
    await mentor.reload();
    await expect(title(mentor)).toHaveText("Nadia Rahman");
    await expect(mentor.getByLabel("Date")).toBeVisible(); // the same section after a reload
  });

  await test.step("The list finds them, and opens them again", async () => {
    await mentor.getByRole("link", { name: "Back to the list" }).click();
    await expect(mentor).toHaveURL(/\/mentor\/participants$/);
    await expect(title(mentor)).toHaveText(`All participants (${before + 1})`);
    const search = mentor.getByLabel("Search by name or username");
    await search.fill("zzz");
    await expect(mentor.getByText("Nobody found.")).toBeVisible();
    await search.fill("NADIA.F");
    const card = mentor.getByRole("link", { name: /Nadia Rahman/ });
    await expect(card).toContainText("@nadia.flow");
    await noOverflow(mentor, "list");
    await card.focus();
    await mentor.keyboard.press("Enter");
    await expect(mentor).toHaveURL(new RegExp(`${nadia}$`));
    await mentor.goBack();
    await expect(title(mentor)).toHaveText(`All participants (${before + 1})`);
  });

  await test.step("Added without a login, then given one from their page", async () => {
    await mentor.getByRole("link", { name: "Add new" }).click();
    await details(mentor, "Rafi Islam", 9);
    await next(mentor);
    await mentor.getByRole("button", { name: "I'll make the login later" }).click();
    await expect(mentor.getByText("You can make their login later")).toBeVisible();
    await mentor.getByRole("button", { name: "Add another" }).click();
    await expect(mentor.getByLabel("Full name")).toHaveValue("");
    await goTo(mentor, "/mentor/participants");
    await expect(mentor.getByLabel("Search by name or username")).toHaveValue("NADIA.F"); // kept while away
    await mentor.getByLabel("Search by name or username").fill("");
    await mentor.getByRole("button", { name: /^No login/ }).click();
    await expect(mentor.getByRole("link", { name: /Rafi Islam/ })).toBeVisible();
    await expect(mentor.getByRole("link", { name: /Nadia Rahman/ })).toHaveCount(0);
    await mentor.getByRole("link", { name: /Rafi Islam/ }).click();
    await section(mentor, "Login");
    await expect(mentor.getByText("No login yet.")).toBeVisible();
    await mentor.getByRole("button", { name: "Create a login" }).click();
    const form = mentor.getByRole("dialog", { name: "Create a login" });
    await form.getByLabel("Username").fill("rafi.flow");
    await form.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await form.getByRole("button", { name: "Confirm" }).click();
    await mentor.getByRole("dialog", { name: "Login created" }).getByRole("button", { name: "Close", exact: true }).first().click();
    await expect(mentor.getByRole("main")).toContainText("@rafi.flow");
  });

  await test.step("Another mentor's child opens too; only a missing id is not found", async () => {
    await mentor.goto(otherChild);
    await expect(title(mentor)).toHaveText("Other Child");
    await expect(mentor.getByRole("main")).toContainText("Added by: Other Mentor");
    for (const path of ["/mentor/participants/0123456789abcdef01234567", "/mentor/participants/nonsense"]) {
      await mentor.goto(path);
      await expect(title(mentor)).toHaveText("Not found");
    }
  });

  await test.step("Old links still work, and other people are sent to their own home", async () => {
    await mentor.goto("/#verify");
    await expect(mentor).toHaveURL(/\/mentor\/verify$/);
    await expect(title(mentor)).toHaveText("To review");
    await admin.goto("/mentor/participants");
    await expect(admin).toHaveURL(/\/$/);
    const visitor = await person(browser, problems);
    await visitor.goto(nadia);
    await expect(visitor.locator("#sign-in")).toBeVisible();
  });

  await test.step("Bangla, with Bangla digits", async () => {
    await goTo(mentor, "/mentor");
    await mentor.getByRole("button", { name: "বাংলা" }).click();
    await expect(title(mentor)).toHaveText("অংশগ্রহণকারী যোগ করুন");
    await expect(mentor.getByRole("link", { name: `সকল অংশগ্রহণকারী (${bangla(before + 2)})` })).toBeVisible();
    await noOverflow(mentor, "add-bn");
    await goTo(mentor, "/mentor/participants");
    await expect(title(mentor)).toHaveText(`সকল অংশগ্রহণকারী (${bangla(before + 2)})`);
    await noOverflow(mentor, "list-bn");
  });

  await test.step("Children saved before consent was dropped (none, PENDING, WITHDRAWN) are recorded and get a login", async () => {
    const LEGACY = [["Legacy None", "missing"], ["Legacy Pending", "PENDING"], ["Legacy Withdrawn", "WITHDRAWN"]];
    await mentor.getByRole("button", { name: "English" }).click();
    await expect(title(mentor)).toHaveText(/All participants/);
    for (const [i, [name, state]] of LEGACY.entries()) {
      await goTo(mentor, "/mentor");
      await details(mentor, name, 10);
      await next(mentor);
      await mentor.getByRole("button", { name: "I'll make the login later" }).click();
      await expect(mentor.getByText("You can make their login later")).toBeVisible();
      expect((await mentor.request.post(`${API}/e2e/legacy-consent`, { data: { displayName: name, state } })).ok()).toBe(true);
      await mentor.getByRole("link", { name: "See details" }).click();
      await section(mentor, "Attendance");
      const fajr = mentor.getByRole("listitem").filter({ hasText: "Fajr" });
      await fajr.getByRole("button", { name: "Record" }).click();
      await fajr.getByRole("button", { name: "Mosque, in congregation" }).click();
      const saved = mentor.getByRole("dialog", { name: "Alhamdulillah! Attendance saved" });
      await expect(saved).toContainText(name);
      await saved.getByRole("button", { name: "OK" }).click();
      await expect(fajr).toContainText("Verified");
      await section(mentor, "Login");
      await mentor.getByRole("button", { name: "Create a login" }).click();
      const form = mentor.getByRole("dialog", { name: "Create a login" });
      await form.getByLabel("Username").fill(`legacy.kid${i}`);
      await form.getByLabel("Password", { exact: true }).fill(PASSWORD);
      await form.getByRole("button", { name: "Confirm" }).click();
      await mentor.getByRole("dialog", { name: "Login created" }).getByRole("button", { name: "Close", exact: true }).first().click();
      await expect(mentor.getByRole("main")).toContainText(`@legacy.kid${i}`);
    }
    // A login that a withdrawal had suspended still opens now
    expect((await mentor.request.post(`${API}/e2e/legacy-consent`, { data: { displayName: "Legacy Withdrawn", state: "WITHDRAWN" } })).ok()).toBe(true);
    const kid = await browser.newContext();
    const res = await kid.request.post("/api/auth/sign-in/username", { data: { username: "legacy.kid2", password: PASSWORD }, headers: { origin: "http://localhost:3100" } });
    expect(res.status()).toBe(200);
    await kid.close();
  });

  await test.step("A prayer stays locked until it starts, and unlocks by itself", async () => {
    const at = (time) => new Date(`${today()}T${time}:00+06:00`).toISOString();
    const clock = { fajr: "05:00", sunrise: "06:20", dhuhr: "11:45", asr: "15:30", maghrib: "17:10", isha: "18:30" };
    const times = { date: today(), timeZone: "Asia/Dhaka", ...clock, at: Object.fromEntries(Object.entries(clock).map(([k, v]) => [k, at(v)])) };
    const context = await browser.newContext({ viewport: { width: 375, height: 800 }, storageState: await mentor.context().storageState() });
    await context.addInitScript(() => localStorage.setItem("salah40-lang", "en"));
    const early = await context.newPage();
    early.on("pageerror", (e) => problems.push(String(e)));
    await early.clock.install({ time: new Date(at("04:50")) });
    await early.route("**/api/prayer-times?*", (route) => route.fulfill({ json: { success: true, data: times, error: null } }));
    await early.goto(`${nadia}#attendance`);
    const fajr = early.getByRole("listitem").filter({ hasText: "Fajr" });
    const locked = fajr.getByRole("button", { name: "Starts at 5:00 AM" });
    await expect(locked).toHaveAttribute("aria-disabled", "true");
    await expect(early.getByRole("listitem").filter({ hasText: "Isha" }).getByRole("button", { name: "Starts at 6:30 PM" })).toBeVisible();
    await early.clock.runFor("09:00"); // 04:59, inside the two minutes before Fajr
    await expect(fajr.getByRole("button", { name: "Record" })).toBeEnabled();
    await expect(locked).toHaveCount(0);
    await early.clock.runFor("02:00"); // 05:01: Fajr's time is now
    await expect(fajr.getByText("Now", { exact: true })).toBeVisible();
    await context.close();
  });

  expect(problems).toEqual([]);
});
