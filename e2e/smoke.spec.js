// Everything the Admin, mentor and child can do that the main test does not reach.
import { expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery";
const GOOGLE = "https://accounts.google.com/**";
const CYCLE_AGE = "/api/e2e/age";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

async function person(browser, problems, viewport = { width: 1280, height: 720 }) {
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/status of 4\d\d/.test(m.text())) problems.push(m.text());
  });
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

const go = (page, view) => page.locator(`nav a[href="#${view}"]:visible`).click();
const goTo = (page, path) => page.locator(`nav a[href="${path}"]:visible`).click();
const section = (page, name) => page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name, exact: true }).click();

/** A mentor opens a child from their list. */
async function openChild(page, name) {
  await goTo(page, "/mentor/participants");
  await page.getByRole("link", { name: new RegExp(name) }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
}
const row = (page, text) => page.getByRole("listitem").filter({ hasText: text });
const dialog = (page) => page.getByRole("dialog");

async function addChild(page, name, mentor) {
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Date of birth").fill(`${Number(today().slice(0, 4)) - 10}-01-01`);
  if (mentor) await page.getByLabel("Mentor").selectOption({ label: mentor });
  await page.getByRole("button", { name: "Add participant" }).click();
}

test("smoke: every feature, through the screens", async ({ browser }) => {
  test.setTimeout(200_000);
  const problems = [];
  const [admin, mentor, child] = [await person(browser, problems), await person(browser, problems), await person(browser, problems, { width: 375, height: 800 })];

  await test.step("Admin: mentors", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await go(admin, "mentors");
    for (const n of ["Two", "Three"]) {
      await admin.getByLabel("Name").fill(`Mentor ${n}`);
      await admin.getByLabel("Email").fill(`mentor.${n.toLowerCase()}@example.com`);
      await admin.getByRole("button", { name: "Authorize a mentor" }).click();
      await expect(row(admin, `Mentor ${n}`)).toBeVisible();
      await expect(admin.getByRole("status")).toContainText("Email sent");
    }
    await row(admin, "Mentor Two").getByRole("button", { name: "Send the welcome again" }).click();
    await expect(admin.getByRole("status")).toContainText("Email sent");
    const line = row(admin, "Mentor Three");
    await line.getByRole("button", { name: "Revoke" }).click();
    await dialog(admin).getByLabel("Reason").fill("Smoke test");
    await dialog(admin).getByRole("button", { name: "Revoke" }).click();
    await expect(line).toContainText("Revoked");
    await admin.getByLabel("Name").fill("Mentor Three");
    await admin.getByLabel("Email").fill("mentor.three@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(line).not.toContainText("Revoked");
  });

  await test.step("Admin: the campaign pauses and resumes", async () => {
    await go(admin, "campaign");
    const start = admin.getByRole("button", { name: "Start the campaign" });
    const pause = admin.getByRole("button", { name: "Pause before next cycle" });
    await expect(start.or(pause)).toBeVisible();
    if (await start.isVisible()) {
      await admin.getByLabel("Start date").fill(today());
      await start.click();
    }
    await pause.click();
    await expect(admin.getByText("The current cycle continues")).toBeVisible();
    await admin.getByRole("button", { name: "Resume" }).click();
    await expect(pause).toBeVisible();
  });

  await test.step("Admin: adds a child for one mentor; every other mentor serves them too", async () => {
    await go(admin, "people");
    await addChild(admin, "Karim Uddin", "Mentor Three");
    await expect(row(admin, "Karim Uddin")).toBeVisible();
    await expect(row(admin, "Karim Uddin").getByRole("button", { name: "Change mentor" })).toHaveCount(0);
  });

  await test.step("Mentor: corrects a name, makes a login and records all five prayers", async () => {
    await googleSignIn(mentor, "/", "mentor.two@example.com");
    await openChild(mentor, "Karim Uddin");
    await section(mentor, "Profile");
    await mentor.getByRole("textbox", { name: "Name", exact: true }).fill("Karim Ahmed"); // pages visited before stay, hidden
    await mentor.getByRole("button", { name: "Save" }).click();
    await expect(mentor.getByRole("heading", { level: 1 })).toHaveText("Karim Ahmed");
    await section(mentor, "Login");
    await mentor.getByRole("button", { name: "Create a login" }).click();
    const form = mentor.getByRole("dialog", { name: "Create a login" });
    await form.getByLabel("Username").fill("green.heron");
    await form.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Confirm" }).click();
    await mentor.getByRole("dialog", { name: "Login created" }).getByRole("button", { name: "Close", exact: true }).first().click();
    await section(mentor, "Attendance");
    for (const [prayer, choice] of [["Fajr", "Mosque, in congregation"], ["Dhuhr", "Mosque, not in congregation"], ["Asr", "Home or elsewhere"], ["Maghrib", "Qaza"]]) {
      await row(mentor, prayer).first().getByRole("button", { name: "Record" }).click();
      await mentor.getByRole("button", { name: choice, exact: true }).click();
      await expect(row(mentor, prayer).first()).toContainText(choice === "Qaza" ? "Qaza due" : "Verified");
    }
    await section(mentor, "Overview");
    await expect(mentor.getByRole("main")).toContainText(/Day \d+ of \d+/);
  });

  await test.step("Child: completes a Qaza and submits a prayer", async () => {
    await child.goto("/");
    await child.getByLabel("Username").fill("green.heron");
    await child.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await child.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(child.getByText("Karim Ahmed")).toBeVisible();
    await row(child, "Isha").getByRole("button", { name: "Record" }).click();
    await child.getByRole("button", { name: "Mosque, in congregation" }).click();
    const saved = child.getByRole("dialog", { name: "Alhamdulillah! Attendance saved" });
    await expect(saved).toContainText("Waiting for the mentor to verify");
    await child.keyboard.press("Escape");
    await expect(saved).toBeHidden();
    await expect(row(child, "Isha")).toContainText("Waiting for mentor");
    await go(child, "progress");
    await child.getByRole("button", { name: "Completed" }).click();
    await expect(child.getByRole("button", { name: "Completed" })).toHaveCount(0);
    await go(child, "ranking");
    await expect(async () => { // the test server keeps the top three for 5 seconds (TOP_CACHE_SECONDS)
      await child.reload();
      await expect(row(child, "(you)")).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 30_000 });
    await go(child, "profile");
    await expect(child.getByText("@green.heron")).toBeVisible();
  });

  await test.step("Mentor: accepts the Qaza and rejects the prayer", async () => {
    await mentor.reload(); // a reload keeps the participant and the section
    await expect(mentor.getByRole("heading", { level: 1 })).toHaveText("Karim Ahmed");
    await section(mentor, "Qaza prayers");
    await mentor.getByRole("button", { name: "Accept" }).click();
    await expect(mentor.getByRole("button", { name: "Accept" })).toHaveCount(0);
    await goTo(mentor, "/mentor/verify");
    await mentor.getByRole("link", { name: /Karim Ahmed/ }).click();
    const request = mentor.getByRole("listitem").filter({ hasText: "Isha" });
    await request.getByRole("button", { name: "Reject", exact: true }).click();
    await request.getByLabel("Reason").fill("Was not there");
    await request.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(mentor.getByText("Nothing to review.").filter({ visible: true })).toBeVisible();
    await child.reload();
    await go(child, "home");
    await expect(row(child, "Isha")).toContainText("Not reported");
  });

  await test.step("Admin: spot check, flag and correction", async () => {
    await go(admin, "spot");
    const line = row(admin, "Asr").first();
    await line.locator("summary").click();
    await line.getByLabel("Reason").fill("Please check");
    await line.getByRole("button", { name: "Flag" }).click();
    await expect(line.getByText("Flagged")).toBeVisible();
    await go(admin, "overview");
    await expect(admin.getByRole("link", { name: /Flagged/ })).toContainText("1");
    await go(admin, "reviews");
    await admin.getByLabel(/^Wrong/).check();
    await admin.getByLabel("Reason").fill("It never happened");
    await admin.getByRole("button", { name: "Confirm" }).click();
    await expect(admin.getByText("No open reviews")).toBeVisible();
    await go(admin, "results");
    await expect(admin.getByRole("cell", { name: "Karim Ahmed" })).toBeVisible();
  });

  await test.step("Admin: the sidebar stays put and scrolls by itself", async () => {
    await admin.setViewportSize({ width: 1280, height: 320 });
    const nav = admin.getByRole("navigation", { name: "Menu" }).first();
    await admin.evaluate(() => window.scrollTo(0, 10_000));
    const box = await nav.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(Math.round(box.y + box.height)).toBeLessThanOrEqual(320);
    const last = nav.getByRole("link", { name: "Settings" });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    await admin.setViewportSize({ width: 375, height: 420 });
    await admin.getByRole("button", { name: "More" }).click();
    const inSheet = dialog(admin).getByRole("link", { name: "Settings" });
    await inSheet.scrollIntoViewIfNeeded();
    await expect(inSheet).toBeInViewport({ ratio: 1 });
    await inSheet.click();
    await expect(admin.getByLabel("Current password")).toBeVisible();
    await admin.setViewportSize({ width: 1280, height: 720 });
  });

  await test.step("40 days later: late entry is over, results are final, and the next cycle has begun", async () => {
    await admin.request.post(CYCLE_AGE);
    await admin.reload();
    await go(admin, "people");
    await expect(row(admin, "Karim Ahmed")).toBeVisible(); // not an empty list between cycles
    await admin.getByRole("button", { name: /^Add everyone to cycle/ }).click();
    await admin.waitForTimeout(3000);
    await admin.reload();
    await expect(admin.getByLabel("Campaign").locator("option:checked")).toContainText("Active");
    await expect(row(admin, "Karim Ahmed")).toBeVisible();
    await go(admin, "results");
    await expect(admin.getByRole("button", { name: "Finalize results" })).toHaveCount(0); // already done, by itself
    const [file] = await Promise.all([admin.waitForEvent("download"), admin.getByRole("link", { name: "Download results" }).click()]);
    expect(file.suggestedFilename()).toMatch(/^salah40-cycle-\d+\.csv$/);
    await go(admin, "audit");
    await expect(admin.getByText("CYCLE_FINALIZED")).toBeVisible();
    await child.reload();
    await go(child, "progress");
    await child.getByRole("button", { name: "Past campaigns" }).click();
    await expect(child.getByTestId("mosque")).toContainText("2");
    await mentor.reload();
    await goTo(mentor, "/mentor/participants");
    await expect(mentor.getByRole("link", { name: /Karim Ahmed/ })).toBeVisible();
  });

  await test.step("Mentor: a late entry", async () => {
    // A cycle that began today has no earlier day, so the late mark itself is covered by the server's tests.
    await mentor.getByRole("link", { name: /Karim Ahmed/ }).click();
    await section(mentor, "Attendance");
    await expect(mentor.getByLabel("Date")).toHaveAttribute("max", today());
  });

  expect(problems).toEqual([]);
});
