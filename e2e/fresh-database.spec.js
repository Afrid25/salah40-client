// Production on its first day: an empty database with only the Admin. Every screen of every role
// must show its "nothing yet" state and the next step, never a crash or a generic error.
// Runs first (see playwright.config.js) and leaves the database empty again for the other files.
import { expect, test } from "@playwright/test";

const GOOGLE = "https://accounts.google.com/**";
const ADMIN = "admin@example.com";
const MENTOR = "first.mentor@example.com";
const CHILD = { name: "Amina First", username: "star.reader7", password: "first child password" };
const ADMIN_VIEWS = ["overview", "mentors", "people", "campaign", "reviews", "spot", "results", "audit", "settings"];
const MENTOR_PAGES = ["/mentor", "/mentor/participants", "/mentor/verify", "/mentor/ranking", "/mentor/profile"];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;

/** A browser of its own, in English, that keeps every page error and console error. */
async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`${page.url()}: ${e}`));
  page.on("console", (m) => m.type() === "error" && !/status of 4\d\d/.test(m.text()) && problems.push(`${page.url()}: ${m.text()}`));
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

const go = (page, view) => page.locator(`nav a[href="#${view}"]:visible`).click();
const heading = (page) => page.getByRole("heading", { level: 1 });
/** No part of the page fell back to its error card. */
const noErrorCard = (page) => expect(page.getByText("Something went wrong showing this part.")).toHaveCount(0);

test.afterAll(async ({ request }) => {
  await request.post("/api/e2e/reset"); // the other files expect the empty database too
});

test("a fresh database: every role's first day works, with no crash", async ({ browser }) => {
  test.setTimeout(240_000);
  const problems = [];
  const admin = await person(browser, problems);
  const mentor = await person(browser, problems);
  const child = await person(browser, problems);

  await test.step("Admin: every screen shows the next step, not an error", async () => {
    await googleSignIn(admin, "/admin/login", ADMIN);
    await expect(admin).toHaveURL(/\/$/);
    for (const view of ADMIN_VIEWS) {
      await go(admin, view);
      await expect(heading(admin)).toBeVisible();
      await noErrorCard(admin);
    }
    for (const view of ["people", "spot", "results"]) {
      await go(admin, view);
      await expect(admin.getByText("There's no campaign yet.")).toBeVisible();
      await expect(admin.getByRole("link", { name: "Create the first campaign" })).toBeVisible();
    }
  });

  await test.step("Admin authorizes the first mentor", async () => {
    await go(admin, "mentors");
    await admin.getByLabel("Name").fill("First Mentor");
    await admin.getByLabel("Email").fill(MENTOR);
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(admin.getByText(MENTOR)).toBeVisible();
  });

  await test.step("Mentor, before any campaign: every page says so", async () => {
    await googleSignIn(mentor, "/", MENTOR);
    for (const path of MENTOR_PAGES) {
      await mentor.goto(path);
      await expect(heading(mentor)).toBeVisible();
      await noErrorCard(mentor);
    }
    for (const path of ["/mentor", "/mentor/participants", "/mentor/verify"]) {
      await mentor.goto(path);
      await expect(mentor.getByText("No campaign has started yet")).toBeVisible();
    }
  });

  await test.step("Admin creates the first campaign from the Overview's button", async () => {
    await go(admin, "overview");
    await admin.getByRole("link", { name: "Create the first campaign" }).click();
    await admin.getByLabel("Name").fill("First campaign");
    await admin.getByLabel("Start date").fill(today());
    await admin.getByRole("button", { name: "Start the campaign" }).click();
    await expect(admin.getByRole("button", { name: "Pause before next cycle" })).toBeVisible();
    await go(admin, "overview");
    await expect(admin.getByText("Cycle 1")).toBeVisible();
    await expect(admin.getByRole("link", { name: "Create the first campaign" })).toHaveCount(0);
    for (const view of ADMIN_VIEWS) {
      await go(admin, view);
      await expect(heading(admin)).toBeVisible();
      await noErrorCard(admin);
    }
  });

  await test.step("Mentor visits every page, then adds the first child with a login", async () => {
    for (const path of MENTOR_PAGES) {
      await mentor.goto(path);
      await expect(heading(mentor)).toBeVisible();
      await noErrorCard(mentor);
    }
    await mentor.goto("/mentor");
    await mentor.getByLabel("Full name").fill(CHILD.name);
    await mentor.getByLabel("Date of birth").fill(bornAged(10));
    await mentor.getByRole("button", { name: "Next", exact: true }).click();
    await mentor.getByLabel("Username", { exact: true }).fill(CHILD.username);
    await mentor.getByLabel("Password", { exact: true }).fill(CHILD.password);
    await mentor.getByLabel("The guardian has given consent").check();
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByText(CHILD.username).first()).toBeVisible();
    for (const path of ["/mentor/participants", "/mentor/verify"]) {
      await mentor.goto(path);
      await expect(heading(mentor)).toBeVisible();
      await noErrorCard(mentor);
    }
    await mentor.goto("/mentor/participants");
    await mentor.getByLabel("Search by name or username").fill("star.reader");
    await expect(mentor.getByText(CHILD.name)).toBeVisible();
  });

  await test.step("The child signs in and sees their first day", async () => {
    await child.goto("/");
    await child.getByLabel("Username").fill(CHILD.username);
    await child.getByLabel("Password", { exact: true }).fill(CHILD.password);
    await child.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(child.getByRole("navigation", { name: "Menu" }).first()).toBeAttached();
    for (const view of ["home", "progress", "ranking", "profile"]) {
      await go(child, view);
      await noErrorCard(child);
    }
    await go(child, "home");
    await expect(child.getByText("Your campaign hasn't started yet.")).toHaveCount(0);
  });

  expect(problems).toEqual([]);
  for (const page of [admin, mentor, child]) await page.context().close();
});
