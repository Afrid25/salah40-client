// Mobile data that drops or crawls: a tap is kept and sent later once, and a slow server is never "no internet".
import { expect, test } from "@playwright/test";

const GOOGLE = "https://accounts.google.com/**";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;
const at = (time) => new Date(`${today()}T${time}:00+06:00`).toISOString();
const clock = { fajr: "05:00", sunrise: "06:20", dhuhr: "11:45", asr: "15:30", maghrib: "17:10", isha: "18:30" };
const times = { date: today(), timeZone: "Asia/Dhaka", ...clock, at: Object.fromEntries(Object.entries(clock).map(([k, v]) => [k, at(v)])) };

async function googleSignIn(page, path, email) {
  await page.goto(path);
  await page.route(GOOGLE, (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const code = Buffer.from(JSON.stringify({ sub: `google-${email}`, email, email_verified: true, name: "G" })).toString("base64url");
    return route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}?${new URLSearchParams({ code, state: asked.get("state") })}` } });
  });
  if (path === "/") await page.getByRole("button", { name: /^Mentor/ }).click();
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await expect(page.getByRole("navigation", { name: "Menu" }).first()).toBeAttached();
}

const row = (page, name) => page.getByRole("listitem").filter({ hasText: name });
const card = (page, prayer) => page.locator(`[data-prayer="${prayer}"]`);
const verified = async (page, prayer) => Number((await card(page, prayer).textContent()).match(/(\d+)\/\d+/)[1]);

test("a tap made offline is kept, sent once when back online, and a slow server is not 'no internet'", async ({ browser }) => {
  test.setTimeout(240_000);
  const problems = [];
  const adminContext = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await adminContext.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const admin = await adminContext.newPage();
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const mentor = await context.newPage();
  mentor.on("pageerror", (e) => problems.push(String(e)));

  await test.step("A mentor with two children", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await admin.locator('nav a[href="#campaign"]:visible').click();
    const start = admin.getByRole("button", { name: "Start the campaign" });
    await expect(start.or(admin.getByRole("button", { name: "Pause before next cycle" }))).toBeVisible();
    if (await start.isVisible()) { await admin.getByLabel("Start date").fill(today()); await start.click(); }
    await admin.locator('nav a[href="#mentors"]:visible').click();
    await admin.getByLabel("Name").fill("Offline Mentor");
    await admin.getByLabel("Email").fill("offline.mentor@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(admin.getByRole("listitem").filter({ hasText: "Offline Mentor" })).toBeVisible();
    await googleSignIn(mentor, "/", "offline.mentor@example.com");
    for (const name of ["Offline Alpha", "Offline Beta"]) {
      await mentor.goto("/mentor/add");
      await mentor.getByLabel("Full name").fill(name);
      await mentor.getByLabel("Date of birth").fill(bornAged(11));
      await mentor.getByRole("button", { name: "Next", exact: true }).click();
      await mentor.getByRole("button", { name: "I'll make the login later" }).click();
      await expect(mentor.getByRole("link", { name: "See details" })).toBeVisible();
    }
  });

  await mentor.clock.install({ time: new Date(at("12:00")) });
  await mentor.route("**/api/prayer-times?*", (route) => route.fulfill({ json: { success: true, data: times, error: null } }));
  await mentor.goto("/mentor/participants");
  await mentor.clock.resume();
  const quick = (name) => row(mentor, name).getByRole("button", { name: "Quick attendance · Dhuhr" });
  const before = await verified(mentor, "DHUHR");

  await test.step("Offline: the tap is kept, amber, and counted nowhere yet", async () => {
    await context.setOffline(true);
    await quick("Offline Alpha").click();
    await expect(row(mentor, "Offline Alpha").getByRole("button", { name: "Waiting to send" })).toBeDisabled();
    await expect(mentor.getByText("1 attendance waiting to send")).toBeVisible();
    await expect(mentor.getByText("No internet connection").first()).toBeVisible();
    expect(await verified(mentor, "DHUHR")).toBe(before);
  });

  await test.step("Back online: it is sent automatically, once, and counted", async () => {
    await context.setOffline(false);
    await expect(mentor.getByText("1 attendance waiting to send")).toHaveCount(0, { timeout: 40_000 });
    await expect(row(mentor, "Offline Alpha").getByRole("button", { name: "Recorded" })).toBeDisabled();
    expect(await verified(mentor, "DHUHR")).toBe(before + 1);
    await mentor.reload();
    expect(await verified(mentor, "DHUHR")).toBe(before + 1);
  });

  await test.step("A slow server shows the slow message, never 'no internet'", async () => {
    await mentor.route("**/api/enrollments/*/attendance", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 12_000));
      await route.continue();
    });
    await quick("Offline Beta").click();
    await expect(mentor.getByText("The server is slow, trying again…")).toBeVisible({ timeout: 20_000 });
    await expect(mentor.getByText("No internet connection")).toHaveCount(0);
    await expect(row(mentor, "Offline Beta").getByRole("button", { name: "Recorded" })).toBeVisible({ timeout: 30_000 });
    expect(await verified(mentor, "DHUHR")).toBe(before + 2);
  });

  expect(problems).toEqual([]);
});
