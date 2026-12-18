// Every active mentor serves every child, and reviews one participant at a time.
import { expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery";
const NEW_PASSWORD = "a brand new password";
const GOOGLE = "https://accounts.google.com/**";
const API = "http://127.0.0.1:4100/api";
const WIDTHS = [320, 375, 768, 1280];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const daysAgo = (n) => new Date(Date.parse(`${today()}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
const bornAged = (years) => `${Number(today().slice(0, 4)) - years}-01-01`;
const shown = (date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
const MENTORS = { a: ["Amina Mentor", "amina@example.com"], b: ["Bilal Mentor", "bilal@example.com"], c: ["Chand Mentor", "chand@example.com"] };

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
}
const mentorSignIn = async (page, email) => {
  await googleSignIn(page, "/", email);
  await expect(page.getByRole("navigation", { name: "Menu" }).first()).toBeAttached();
};

/** A call from inside the page, with its session, the way the app itself calls. */
const call = (page, method, path, body) => page.evaluate(async ([m, p, b]) => {
  const res = await fetch(`/api${p}`, { method: m, headers: b ? { "content-type": "application/json" } : {}, body: b && JSON.stringify(b) });
  return { status: res.status, json: await res.json().catch(() => null) };
}, [method, path, body]);
const send = (page, id, entry) => call(page, "POST", `/enrollments/${id}/attendance`, { requestKey: crypto.randomUUID(), ...entry });

const goTo = (page, path) => page.locator(`nav a[href="${path}"]:visible`).click();
const title = (page) => page.getByRole("heading", { level: 1 });
const badge = (scope, label) => scope.getByRole("img", { name: label });
const verifyTab = (page) => page.locator('nav a[href="/mentor/verify"]:visible');
const waitingPeople = async (page) => Number((await verifyTab(page).textContent()).match(/^\d+/)?.[0] ?? 0);

/** Adds a child through the two steps. Returns their enrollment id. */
async function addChild(page, name, username) {
  await goTo(page, "/mentor/add");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Date of birth").fill(bornAged(11));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  if (username) {
    await page.getByLabel("Username", { exact: true }).fill(username);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Add", exact: true }).click();
  } else {
    await page.getByRole("button", { name: "I'll make the login later" }).click();
  }
  const href = await page.getByRole("link", { name: "See details" }).getAttribute("href");
  await page.getByRole("button", { name: "Add another" }).click();
  return href.split("/").pop();
}

async function noOverflow(page, name) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const { overflow, culprit } = await page.evaluate(() => {
      const over = document.documentElement.scrollWidth - window.innerWidth;
      const wide = over > 0 ? [...document.querySelectorAll("body *")].reduce((far, el) => (el.getBoundingClientRect().right > (far?.getBoundingClientRect().right ?? window.innerWidth + 0.5) ? el : far), null) : null;
      return { overflow: over, culprit: wide ? wide.outerHTML.slice(0, 120) : "" };
    });
    expect(overflow, `${name} overflows at ${width}px (${culprit})`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 375, height: 800 });
}

test("every mentor serves every child, and reviews them one at a time", async ({ browser, request }) => {
  test.setTimeout(240_000);
  const problems = [];
  const [admin, a, b, c, child] = await Promise.all(Array.from({ length: 5 }, () => person(browser, problems)));
  const ids = {};

  await test.step("The Admin makes sure a cycle runs and authorizes three mentors", async () => {
    await googleSignIn(admin, "/admin/login", "admin@example.com");
    await admin.locator('nav a[href="#campaign"]:visible').click();
    const start = admin.getByRole("button", { name: "Start the campaign" });
    await expect(start.or(admin.getByRole("button", { name: "Pause before next cycle" }))).toBeVisible();
    if (await start.isVisible()) {
      await admin.getByLabel("Start date").fill(today());
      await start.click();
    }
    await admin.locator('nav a[href="#mentors"]:visible').click();
    for (const [name, email] of Object.values(MENTORS)) {
      await admin.getByLabel("Name").fill(name);
      await admin.getByLabel("Email").fill(email);
      await admin.getByRole("button", { name: "Authorize a mentor" }).click();
      await expect(admin.getByRole("listitem").filter({ hasText: name })).toBeVisible();
    }
  });

  await test.step("Mentor A adds three children: one will wait, one is verified, one sends nothing", async () => {
    await mentorSignIn(a, MENTORS.a[1]);
    ids.pending = await addChild(a, "Pending Child", "amber.fox");
    ids.verified = await addChild(a, "Verified Child", "green.owl");
    ids.quiet = await addChild(a, "Quiet Child", null);
    expect((await request.post(`${API}/e2e/backdate`, { data: { enrollmentId: ids.pending, days: 2 } })).ok()).toBe(true);
    expect((await send(a, ids.verified, { kind: "ON_TIME", date: today(), prayer: "FAJR", location: "MOSQUE", congregation: true })).status).toBe(200);
    expect((await send(a, ids.pending, { kind: "QAZA", date: daysAgo(1), prayer: "MAGHRIB" })).status).toBe(200);
  });

  let before;
  await test.step("The child sends two late prayers, three for today and a Qaza made up", async () => {
    before = (await call(a, "GET", `/roster?enrollmentId=${ids.pending}`)).json.meta.waiting;
    await child.goto("/");
    await child.getByLabel("Username").fill("amber.fox");
    await child.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await child.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(child.getByText("Pending Child").first()).toBeVisible();
    const home = { kind: "ON_TIME", location: "HOME", congregation: false };
    for (const [date, prayer] of [[daysAgo(1), "FAJR"], [daysAgo(1), "DHUHR"], [today(), "ASR"], [today(), "MAGHRIB"], [today(), "ISHA"]]) {
      expect((await send(child, ids.pending, { ...home, date, prayer })).status).toBe(200);
    }
    const qazas = (await call(child, "GET", `/enrollments/${ids.pending}/qaza`)).json.data;
    const due = qazas.find((q) => q.prayer === "MAGHRIB" && q.status === "DUE");
    expect((await call(child, "POST", `/enrollments/${ids.pending}/qaza/${due._id}/complete`, { completedOn: today() })).status).toBe(200);
  });

  await test.step("A suspended mentor is refused at once, and cannot sign in again", async () => {
    await mentorSignIn(c, MENTORS.c[1]);
    await admin.locator('nav a[href="#mentors"]:visible').click();
    const line = admin.getByRole("listitem").filter({ hasText: MENTORS.c[0] });
    await line.getByRole("button", { name: "Suspend" }).click();
    await admin.getByRole("dialog").getByRole("button", { name: "Suspend" }).click();
    await expect(line).toContainText("Suspended");
    expect((await call(c, "GET", `/roster?enrollmentId=${ids.pending}`)).status).toBe(401);
    await c.reload();
    await expect(c.locator("#sign-in")).toBeVisible();
    await googleSignIn(c, "/", MENTORS.c[1]);
    await expect(c.getByRole("alert").filter({ hasText: "access is turned off" })).toBeVisible();
  });

  await test.step("Mentor B sees A's children, with who added them and where each stands", async () => {
    await mentorSignIn(b, MENTORS.b[1]);
    await expect.poll(() => waitingPeople(b)).toBe(before + 1); // people, not their six items
    await goTo(b, "/mentor/participants");
    const card = (name) => b.getByRole("link", { name: new RegExp(name) });
    for (const name of ["Pending Child", "Verified Child", "Quiet Child"]) await expect(card(name)).toContainText(`Added by: ${MENTORS.a[0]}`);
    await expect(badge(card("Pending Child"), "6 to review")).toBeVisible();
    await expect(badge(card("Verified Child"), "All reviewed")).toBeVisible();
    await expect(card("Quiet Child").getByRole("img")).toHaveCount(0);
  });

  await test.step("B adds a fourth child, and resets the password of a child A added", async () => {
    ids.fourth = await addChild(b, "Fourth Child", null);
    await b.goto(`/mentor/participants/${ids.verified}#login`);
    await b.getByRole("button", { name: "Reset password" }).click();
    await b.getByRole("dialog").getByLabel("Password", { exact: true }).fill(NEW_PASSWORD);
    await b.getByRole("dialog").getByRole("button", { name: "Confirm" }).click();
    await expect(b.getByRole("dialog", { name: "Password changed" })).toBeVisible();
    await b.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).first().click();
  });

  await test.step("The Verify page has one card for the child, oldest first, with what kind of items wait", async () => {
    await goTo(b, "/mentor/verify");
    await expect(title(b)).toHaveText("To review");
    const card = b.getByRole("link", { name: /Pending Child/ });
    await expect(card).toContainText("6 to review");
    await expect(card).toContainText(`Oldest: ${shown(daysAgo(1))}`);
    await expect(card).toContainText("Late entry");
    await expect(card).toContainText("Qaza");
    await expect(badge(card, "6 to review")).toBeVisible();
    await noOverflow(b, "verify-list");
    await card.click();
    await expect(b).toHaveURL(new RegExp(`/mentor/verify/${ids.pending}$`));
    await expect(title(b)).toHaveText("Pending Child");
    await expect(b.getByRole("main")).toContainText("5 prayers and 1 Qaza to review");
    await expect(b.locator('nav[aria-label="Menu"] a[aria-current="page"]:visible')).toContainText("Verify");
    await noOverflow(b, "review");
  });

  const day = (page, date) => page.getByRole("region", { name: shown(date) });
  const item = (page, date, prayer) => day(page, date).getByRole("listitem").filter({ hasText: prayer });
  await test.step("B approves one, and A, on a page opened before, is told B did", async () => {
    await a.goto(`/mentor/verify/${ids.pending}`);
    await expect(item(a, today(), "Asr")).toBeVisible();
    const asr = item(b, today(), "Asr");
    await expect(asr).toContainText("On time");
    await expect(asr).not.toContainText("Late entry");
    await expect(asr).toContainText("Sent by Pending Child");
    await asr.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(asr).toHaveCount(0);
    await item(a, today(), "Asr").getByRole("button", { name: "Approve", exact: true }).click();
    await expect(a.getByRole("status").filter({ hasText: `${MENTORS.b[0]} has already reviewed this.` })).toBeVisible();
  });

  await test.step("A whole day is approved after a list of exactly what will be", async () => {
    const late = item(b, daysAgo(1), "Fajr");
    await expect(late).toContainText("Late entry");
    await expect(late).toContainText(`Prayer day: ${shown(daysAgo(1))}`);
    await expect(late).toContainText(`Sent on ${shown(today())}`);
    await day(b, daysAgo(1)).getByRole("button", { name: "Approve all for this day" }).click();
    const dialog = b.getByRole("dialog");
    await expect(dialog.getByRole("listitem")).toHaveText([/Fajr/, /Dhuhr/]);
    await dialog.getByRole("button", { name: "Approve 2" }).click();
    await expect(day(b, daysAgo(1))).toHaveCount(0);
  });

  await test.step("One is rejected with a reason, the Qaza and the last are approved, and all turns green", async () => {
    const isha = item(b, today(), "Isha");
    await isha.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(isha.getByRole("button", { name: "Reject", exact: true })).toBeDisabled(); // a reason first
    await isha.getByLabel("Reason").fill("Was not at home");
    await isha.getByRole("button", { name: "Reject", exact: true }).click();
    await expect(isha).toHaveCount(0);
    const qaza = b.getByRole("region", { name: "Qaza made up" });
    await qaza.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(qaza).toHaveCount(0);
    await item(b, today(), "Maghrib").getByRole("button", { name: "Approve", exact: true }).click();
    await expect(b.getByText("Nothing to review.").filter({ visible: true })).toBeVisible();
    await expect(badge(b.getByRole("main"), "All reviewed")).toBeVisible();
    await expect.poll(() => waitingPeople(b)).toBe(before);
    await goTo(b, "/mentor/verify");
    await b.getByRole("button", { name: /^All reviewed/ }).click();
    await expect(badge(b.getByRole("link", { name: /Pending Child/ }), "All reviewed")).toBeVisible();
  });

  await test.step("A sees B's child, and B's name on the reviews", async () => {
    await goTo(a, "/mentor/participants");
    await expect(a.getByRole("link", { name: /Fourth Child/ })).toContainText(`Added by: ${MENTORS.b[0]}`);
    await a.goto(`/mentor/participants/${ids.pending}`);
    await expect(badge(a.getByRole("main"), "All reviewed")).toBeVisible();
    await expect(a.getByRole("main")).toContainText(`Added by: ${MENTORS.a[0]}`);
    await a.goto(`/mentor/participants/${ids.pending}#attendance`);
    await a.getByLabel("Date").fill(daysAgo(1));
    const fajr = a.getByRole("listitem").filter({ hasText: "Fajr" });
    await expect(fajr).toContainText(`Recorded by Pending Child · Verified by ${MENTORS.b[0]}`);
    await noOverflow(a, "detail-attendance");
  });

  await test.step("Only a missing id is not found; children cannot use mentor pages", async () => {
    for (const path of ["/mentor/verify/0123456789abcdef01234567", "/mentor/participants/0123456789abcdef01234567"]) {
      await a.goto(path);
      await expect(title(a)).toHaveText("Not found");
    }
    expect((await call(child, "GET", `/roster?enrollmentId=${ids.pending}`)).status).toBe(403);
    await child.goto(`/mentor/verify/${ids.pending}`);
    await expect(child).toHaveURL(/\/$/);
  });

  expect(problems).toEqual([]);
});
