// The home feed: a mentor lands on it, a child sees no funds, and an Admin's new entry reaches the mentor.
import { expect, test } from "@playwright/test";

const GOOGLE = "https://accounts.google.com/**";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;
const KID = { name: "Feed Kid", username: "star.feeder9", password: "first child password" };

async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  return page;
}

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

const balanceOf = async (page) => Number((await page.locator('[data-fund="TABARRUK"] p.text-2xl').textContent()).replace(/[^\d]/g, ""));

test("a mentor lands on the feed, a child sees fund totals only, and the Admin's entry reaches the mentor", async ({ browser }) => {
  test.setTimeout(180_000);
  const problems = [];
  const [admin, mentor, child] = [await person(browser, problems), await person(browser, problems), await person(browser, problems)];

  await test.step("The organization header is on every signed-in page, spelled exactly", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await expect(admin.getByText("চিৎমরম মুসলিম পাড়া যুবসমাজ")).toBeVisible();
    await expect(admin.getByText("গাউসিয়া কমিটি বাংলাদেশ, চিৎমরম ইউনিয়ন শাখা")).toBeVisible();
  });

  await test.step("An Admin starts the campaign and authorizes a mentor", async () => {
    await admin.locator('nav a[href="#campaign"]:visible').click();
    const start = admin.getByRole("button", { name: "Start the campaign" });
    await expect(start.or(admin.getByRole("button", { name: "Pause before next cycle" }))).toBeVisible();
    if (await start.isVisible()) {
      await admin.getByLabel("Start date").fill(today());
      await start.click();
    }
    await admin.locator('nav a[href="#mentors"]:visible').click();
    await admin.getByLabel("Name").fill("Feed Mentor");
    await admin.getByLabel("Email").fill("feed.mentor@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(admin.getByRole("listitem").filter({ hasText: "Feed Mentor" })).toBeVisible();
  });

  await test.step("The mentor lands on the feed, with counts and funds", async () => {
    await googleSignIn(mentor, "/", "feed.mentor@example.com");
    await expect(mentor).toHaveURL(/\/mentor$/);
    await expect(mentor.getByRole("heading", { level: 1, name: "Home" })).toBeVisible();
    await expect(mentor.getByRole("region", { name: "Today's attendance by prayer" })).toBeVisible();
    await expect(mentor.getByRole("heading", { name: "Notices" })).toBeVisible();
    await expect(mentor.locator('[data-fund="TABARRUK"]')).toBeVisible();
    await expect(mentor.getByText(/^(Fajr|Dhuhr)$/).first()).toBeVisible();
  });

  await test.step("Add leads to the wizard, and the Home tab leads back", async () => {
    await mentor.getByRole("link", { name: "Add a new participant" }).click();
    await expect(mentor).toHaveURL(/\/mentor\/add$/);
    await mentor.getByLabel("Full name").fill(KID.name);
    await mentor.getByLabel("Date of birth").fill(bornAged(11));
    await mentor.getByRole("button", { name: "Next", exact: true }).click();
    await mentor.getByLabel("Username", { exact: true }).fill(KID.username);
    await mentor.getByLabel("Password", { exact: true }).fill(KID.password);
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByText(KID.username).first()).toBeVisible();
    await mentor.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "Home" }).click();
    await expect(mentor).toHaveURL(/\/mentor$/);
  });

  await test.step("A child sees the counts, notices and fund totals, never who gave, and the server refuses the entries", async () => {
    await child.goto("/");
    await child.getByLabel("Username").fill(KID.username);
    await child.getByLabel("Password", { exact: true }).fill(KID.password);
    await child.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(child.getByRole("region", { name: "Today's attendance by prayer" })).toBeVisible();
    await expect(child.getByRole("heading", { name: "Notices" })).toBeVisible();
    await expect(child.locator('[data-fund="TABARRUK"]')).toBeVisible();
    await expect(child.getByRole("button", { name: "Download report" })).toHaveCount(0);
    await expect(child.getByRole("link", { name: "Add a new participant" })).toHaveCount(0);
    expect((await child.request.get("/api/feed/funds")).status()).toBe(200);
    expect((await child.request.get("/api/feed/funds/entries")).status()).toBe(403);
  });

  let before;
  await test.step("The Admin adds an entry on the Funds page", async () => {
    before = await balanceOf(mentor);
    await admin.getByRole("button", { name: "More" }).click();
    await admin.getByRole("link", { name: "Funds" }).click();
    await admin.getByLabel("Giver's name").fill("E2E Giver");
    await admin.getByLabel("Amount (৳)").fill("1234");
    await admin.getByLabel("What was given", { exact: false }).fill("e2e gift");
    await admin.getByRole("button", { name: "Save entry" }).click();
    await expect(admin.getByText("e2e gift").first()).toBeVisible();
  });

  await test.step("The mentor sees the new balance and the entry, read only", async () => {
    await mentor.reload();
    await expect(mentor.locator('[data-fund="TABARRUK"]')).toContainText("e2e gift");
    expect(await balanceOf(mentor)).toBe(before + 1234);
    await expect(mentor.locator('[data-fund="TABARRUK"]').getByRole("button")).toHaveCount(0); // the report button is on the card's header, not inside a fund
  });

  await test.step("The Admin reverses it, and the balance returns", async () => {
    await admin.getByRole("button", { name: "Reverse" }).first().click();
    await admin.getByLabel("Reason for the reversal").fill("e2e cleanup");
    await admin.getByRole("button", { name: "Reverse" }).last().click();
    await expect(admin.getByText("Reversed").first()).toBeVisible();
    await mentor.reload();
    await expect(mentor.locator('[data-fund="TABARRUK"]')).toBeVisible();
    expect(await balanceOf(mentor)).toBe(before);
  });

  expect(problems).toEqual([]);
});
