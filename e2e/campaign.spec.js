import { expect, test } from "@playwright/test";

const PASSWORD = "correct horse battery";
const NEW_PASSWORD = "another good password";
const USERNAME = "blue.falcon";
const GOOGLE = "https://accounts.google.com/**";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

async function person(browser, problems) {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await context.addInitScript(() => localStorage.getItem("salah40-lang") ?? localStorage.setItem("salah40-lang", "en"));
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/status of 4\d\d/.test(m.text())) problems.push(m.text());
  });
  return page;
}

/** Stands in for Google's own page. The test server's fake answers the code exchange that follows. */
async function beAtGoogle(page, email) {
  await page.unroute(GOOGLE);
  await page.route(GOOGLE, (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const claims = { sub: `google-${email}`, email, email_verified: true, name: "Google Name" };
    const answer = email ? { code: Buffer.from(JSON.stringify(claims)).toString("base64url") } : { error: "access_denied" };
    const location = `${asked.get("redirect_uri")}?${new URLSearchParams({ ...answer, state: asked.get("state") })}`;
    return route.fulfill({ status: 302, headers: { location } });
  });
}

const googleButton = (page) => page.getByRole("button", { name: "Sign in with Google" });
// Next announces each route change in an alert of its own, which is not ours.
const alert = (page) => page.getByRole("alert").filter({ hasText: /./ }).and(page.locator(":not(#__next-route-announcer__)"));

async function adminSignIn(page, email) {
  await page.goto("/admin/login");
  await beAtGoogle(page, email);
  await googleButton(page).click();
}

async function mentorSignIn(page, email) {
  await page.goto("/");
  await beAtGoogle(page, email);
  await page.getByRole("button", { name: /^Mentor/ }).click();
  await googleButton(page).click();
}

async function emailSignIn(page, email, password) {
  await page.goto("/");
  await page.getByRole("button", { name: /^Mentor/ }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

/** The link in the last email to someone. Emails go out just after the answer. */
async function lastLink(page, to) {
  await page.waitForTimeout(500);
  const sent = await (await page.request.get("/api/e2e/outbox")).json();
  const url = new URL(/https?:\S+/.exec(sent.findLast((m) => m.to === to).text)[0]);
  return url.pathname + url.hash;
}

async function userSignIn(page, username, password) {
  await page.goto("/");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

async function checkLayout(page, name) {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${name} overflows at ${width}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 375, height: 800 });
  await page.screenshot({ path: `test-results/shots/${name}.png`, fullPage: true });
}

/** Opens one of a signed-in person's screens. Only one of the Admin's two menus is ever visible. */
const go = (page, view) => page.locator(`nav a[href="#${view}"]:visible`).click();
/** A mentor's pages are routes of their own. */
const goTo = (page, path) => page.locator(`nav a[href="${path}"]:visible`).click();
const section = (page, name) => page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name, exact: true }).click();

/** Adds a child through the two steps, without a login. */
async function addWithoutLogin(page, name, age) {
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Date of birth").fill(`${Number(today().slice(0, 4)) - age}-01-01`);
  await page.getByRole("button", { name: "Next", exact: true }).click();
}

async function checkBottomBar(page, labels) {
  await page.setViewportSize({ width: 375, height: 800 });
  const bar = page.getByRole("navigation", { name: "Menu" });
  await expect(bar.getByRole("listitem")).toHaveText(labels);
  const box = await bar.boundingBox();
  expect(Math.round(box.y + box.height)).toBe(800);
  for (const tab of await bar.getByRole("listitem").all()) expect((await tab.boundingBox()).height).toBeGreaterThanOrEqual(44);
}

const row = (page, text) => page.getByRole("listitem").filter({ hasText: text });

test("the whole campaign, from first sign-in to a verified prayer", async ({ browser }) => {
  const problems = [];
  const [admin, mentor, child] = [await person(browser, problems), await person(browser, problems), await person(browser, problems)];

  await test.step("Admin signs in, starts a cycle and authorizes a mentor", async () => {
    await adminSignIn(admin, "admin@example.com");
    await checkBottomBar(admin, ["Overview", "Mentors", "Participants", "Campaign", "More"]);
    await go(admin, "campaign");
    await admin.getByLabel("Start date").fill(today());
    await admin.getByRole("button", { name: "Start the campaign" }).click();
    await expect(admin.getByText("Cycle 1")).toBeVisible();
    await go(admin, "mentors");
    await admin.getByLabel("Name").fill("Mentor One");
    await admin.getByLabel("Email").fill("mentor@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(row(admin, "Mentor One")).toContainText("Hasn't signed in yet");
    await admin.getByRole("button", { name: "More" }).click();
    await admin.getByRole("dialog").getByRole("link", { name: "Audit log" }).click();
    await expect(admin.getByText("MENTOR_AUTHORIZED")).toBeVisible();
  });

  await test.step("The mentor sets a password from the welcome email, then changes it", async () => {
    const link = await lastLink(admin, "mentor@example.com");
    await mentor.goto(link);
    await mentor.getByLabel("New password").fill(PASSWORD);
    await checkLayout(mentor, "reset-en");
    await mentor.getByRole("button", { name: "Save" }).click();
    await expect(mentor.getByRole("status")).toContainText("Your password is changed");
    await mentor.goto("/");
    await mentor.goto(link); // the link works once
    await mentor.getByLabel("New password").fill(PASSWORD);
    await mentor.getByRole("button", { name: "Save" }).click();
    await expect(alert(mentor)).toContainText("no longer works");
    await emailSignIn(mentor, "mentor@example.com", "wrong password");
    await expect(alert(mentor)).toContainText("Check your email and password");
    await emailSignIn(mentor, "mentor@example.com", PASSWORD);
    await goTo(mentor, "/mentor/profile");
    await expect(mentor.getByText("mentor@example.com")).toBeVisible();
    await mentor.getByLabel("Current password").fill("wrong password");
    await mentor.getByLabel("New password").fill(NEW_PASSWORD);
    await mentor.getByRole("button", { name: "Change password" }).click();
    await expect(alert(mentor)).toContainText("isn't your current password");
    await mentor.getByLabel("Current password").fill(PASSWORD);
    await mentor.getByRole("button", { name: "Change password" }).click();
    await expect(mentor.getByRole("status")).toContainText("Password changed");
    await mentor.getByRole("button", { name: "Sign out" }).click();
    await expect(mentor.locator("#sign-in")).toBeVisible();

    // Forgotten: the same answer whether or not the account exists
    for (const email of ["nobody@example.com", "mentor@example.com"]) {
      await mentor.goto("/");
      await mentor.getByRole("button", { name: /^Mentor/ }).click();
      await mentor.getByRole("link", { name: "Forgot your password?" }).click();
      await expect(mentor.getByRole("heading", { name: "Forgot your password?" })).toBeVisible();
      await mentor.getByRole("textbox", { name: "Email" }).fill(email); // Next keeps the page before in the document, hidden
      await mentor.getByRole("button", { name: "Send the link" }).click();
      await expect(mentor.getByRole("status")).toContainText("If that account exists");
    }
    await checkLayout(mentor, "forgot-en");
    const reset = await lastLink(admin, "mentor@example.com");
    expect(reset).not.toBe(link);
    await mentor.goto(reset);
    await mentor.getByLabel("New password").fill(PASSWORD);
    await mentor.getByRole("button", { name: "Save" }).click();
    await expect(mentor.getByRole("status")).toContainText("Your password is changed");
  });

  await test.step("Mentor joins, adds a child and records Fajr", async () => {
    await mentorSignIn(mentor, "mentor@example.com");
    await expect(mentor).toHaveURL(/\/mentor$/);
    await addWithoutLogin(mentor, "আব্দুল্লাহ ক্ষিপ্র", 10);
    await mentor.getByRole("button", { name: "I'll make the login later" }).click();
    await mentor.getByRole("link", { name: "See details" }).click();
    await section(mentor, "Attendance");
    await row(mentor, "Fajr").getByRole("button", { name: "Record" }).click();
    await mentor.getByRole("button", { name: "Mosque, in congregation" }).click();
    await expect(mentor.getByRole("status").filter({ hasText: "tick the consent box" })).toBeVisible();
    await expect(row(mentor, "Fajr").getByRole("alert")).toContainText("Parental consent hasn't been recorded");

    // Consent is the mentor's tick when they create the login; the Admin only sees that it is missing
    await admin.reload();
    await go(admin, "people");
    await expect(admin.getByText("Consent needed")).toBeVisible();
    await admin.getByRole("button", { name: "Consent", exact: true }).click();
    await expect(admin.getByText("when creating the child's login")).toBeVisible();
    await expect(admin.getByRole("button", { name: "Record consent" })).toHaveCount(0);
    await admin.getByRole("button", { name: "Close", exact: true }).click();

    const form = mentor.getByRole("dialog", { name: "Create a login" });
    await section(mentor, "Login");
    await mentor.getByRole("button", { name: "Create a login" }).click();
    await form.getByLabel("Username").fill(USERNAME);
    await form.getByLabel("Password", { exact: true }).fill("short12");
    await form.getByRole("button", { name: "Confirm" }).click();
    expect(await form.getByLabel("Password", { exact: true }).evaluate((e) => e.validity.tooShort)).toBe(true);
    await form.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await form.getByRole("button", { name: "Show password" }).click();
    await expect(form.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
    await form.getByRole("button", { name: "Confirm" }).click(); // stopped: the consent box is not ticked
    expect(await form.getByRole("checkbox").evaluate((e) => e.validity.valueMissing)).toBe(true);
    await checkLayout(mentor, "create-login-en");
    await form.getByLabel("The guardian has given consent").check();
    await form.getByRole("button", { name: "Confirm" }).click();

    const made = mentor.getByRole("dialog", { name: "Login created" });
    await expect(made).toContainText(USERNAME);
    await expect(made).toContainText("won't be shown again");
    await expect(made).not.toContainText(PASSWORD);
    await mentor.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await made.getByRole("button", { name: "Copy username" }).click();
    await expect(made.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await mentor.evaluate(() => navigator.clipboard.readText())).toBe(USERNAME);
    await checkLayout(mentor, "login-created-en");
    await made.getByRole("button", { name: "Close", exact: true }).first().click();
    await expect(mentor.getByRole("main")).toContainText(`Username: ${USERNAME}`);
    await expect(mentor.getByRole("main").getByText(`@${USERNAME}`)).toBeVisible(); // the header knows too
    await section(mentor, "Attendance");
    await row(mentor, "Fajr").getByRole("button", { name: "Record" }).click();
    await mentor.getByRole("button", { name: "Mosque, in congregation" }).click();
    await expect(row(mentor, "Fajr")).toContainText("Verified");
  });

  await test.step("A child who is too old is refused", async () => {
    await goTo(mentor, "/mentor");
    await addWithoutLogin(mentor, "Older", 17);
    await expect(mentor.getByText("Not eligible for the campaign")).toBeVisible();
    await expect(mentor.getByRole("alert").filter({ hasText: "7–15" })).toBeVisible();
    await expect(mentor.getByLabel("Username", { exact: true })).toHaveCount(0); // still on the first step
  });

  await test.step("The child signs in and finds their history", async () => {
    await userSignIn(child, USERNAME, PASSWORD);
    await expect(row(child, "Fajr")).toContainText("Verified");
    await checkBottomBar(child, ["Home", "Progress", "Ranking", "Profile"]);
    await go(child, "ranking");
    const top = row(child, "(you)");
    await expect(top).toContainText(/P-[A-Z2-9]{5}/);
    await expect(child.getByText("আব্দুল্লাহ ক্ষিপ্র")).toHaveCount(0); // never a real name

    await admin.reload();
    await admin.getByRole("button", { name: "Consent", exact: true }).click();
    await admin.getByLabel(/Nickname others see/).fill("Falcon");
    await admin.getByRole("button", { name: "Save" }).click();
    await expect(admin.getByRole("dialog")).toBeHidden();
    await child.reload();
    await expect(top).toContainText("Falcon");
    await checkLayout(child, "child-ranking-en");
    await go(child, "progress");
    await expect(child.getByLabel("Date")).toBeVisible();
    await go(child, "profile");
    await expect(child.getByText("আব্দুল্লাহ ক্ষিপ্র")).toBeVisible(); // on their own screen, their own name
    await expect(child.getByText(`@${USERNAME}`)).toBeVisible();
    await expect(child.getByText(/S40-|P-[A-Z2-9]{5}/)).toHaveCount(0);
    await child.getByRole("link", { name: "Settings" }).click();
    const isDark = () => child.evaluate(() => document.documentElement.classList.contains("dark"));
    await child.getByRole("button", { name: "Dark" }).click();
    expect(await isDark()).toBe(true);
    await child.reload();
    await expect(child.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    expect(await isDark()).toBe(true);
    await child.getByRole("button", { name: "Light" }).click();
    expect(await isDark()).toBe(false);
    await child.getByRole("button", { name: "System" }).click();
    await go(child, "home");
  });

  await test.step("The child's own entry counts only after the mentor accepts it", async () => {
    await row(child, "Asr").getByRole("button", { name: "Record" }).click();
    await child.getByRole("button", { name: "Home or elsewhere" }).click();
    await expect(row(child, "Asr")).toContainText("Waiting for mentor");
    await go(child, "progress");
    await expect(child.getByTestId("total")).toContainText("1");
    await mentor.reload();
    await checkBottomBar(mentor, ["Add", "Participants", /^1Verify/, "Ranking", "Profile"]); // one waiting
    await goTo(mentor, "/mentor/verify");
    await mentor.getByRole("link", { name: /আব্দুল্লাহ ক্ষিপ্র/ }).click();
    await mentor.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(mentor.getByText("Nothing to review.").filter({ visible: true })).toBeVisible();
    await expect(mentor.getByRole("link", { name: "Verify", exact: true })).toBeVisible(); // the count is gone
    await child.reload();
    await expect(child.getByTestId("total")).toContainText("2");
    await expect(child.getByTestId("mosque")).toContainText("1");
    await expect(child.getByTestId("home")).toContainText("1");
  });

  await test.step("The mentor resets the child's password, which signs the child out", async () => {
    await goTo(mentor, "/mentor/participants");
    await mentor.getByRole("link", { name: /আব্দুল্লাহ ক্ষিপ্র/ }).click();
    await section(mentor, "Login");
    await mentor.getByRole("button", { name: "Reset password" }).click();
    const form = mentor.getByRole("dialog", { name: "Reset password" });
    await expect(form).toContainText("signed out everywhere");
    await form.getByLabel("Password", { exact: true }).fill(NEW_PASSWORD);
    await checkLayout(mentor, "reset-password-en");
    await form.getByRole("button", { name: "Confirm" }).click();
    await mentor.getByRole("dialog", { name: "Password changed" }).getByRole("button", { name: "Close", exact: true }).first().click();

    // A second child cannot have the same username
    // A second child cannot have the same username. The child is kept when only the login fails.
    await goTo(mentor, "/mentor");
    await addWithoutLogin(mentor, "Second Child", 9);
    await mentor.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByRole("alert").filter({ hasText: "guardian" })).toBeVisible(); // consent not ticked
    await mentor.getByRole("checkbox").check();
    await mentor.getByLabel("Username", { exact: true }).fill("second.child");
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByRole("alert").filter({ hasText: "can't be their full name" })).toBeVisible();
    await mentor.getByLabel("Username", { exact: true }).fill(USERNAME);
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByRole("alert").filter({ hasText: "username is taken" })).toBeVisible();
    await expect(mentor.getByText("Second Child was added, but the login wasn't made")).toBeVisible();
    await expect(mentor.getByRole("button", { name: "Back" })).toHaveCount(0); // nothing to edit now it is saved
    await mentor.getByLabel("Username", { exact: true }).fill("second.heron");
    await mentor.getByRole("button", { name: "Add", exact: true }).click();
    await expect(mentor.getByRole("heading", { name: "Added" })).toBeVisible();
    await expect(mentor.getByText("second.heron")).toBeVisible();
    await goTo(mentor, "/mentor/participants");
    await expect(mentor.getByRole("link", { name: /Second Child/ })).toHaveCount(1); // saved once, not twice

    await child.reload();
    await expect(child.locator("#sign-in")).toBeVisible();
    await userSignIn(child, USERNAME, PASSWORD);
    await expect(alert(child)).toContainText("Check your username and password");
    await userSignIn(child, USERNAME, NEW_PASSWORD);
    await expect(row(child, "Fajr")).toContainText("Verified");
  });

  await test.step("The tab chosen at sign-in gives nobody extra access", async () => {
    for (const page of [child, mentor]) {
      await (page === mentor ? goTo(page, "/mentor/profile") : go(page, "profile"));
      await page.getByRole("button", { name: "Sign out" }).click();
      await expect(page.locator("#sign-in")).toBeVisible();
    }
    await mentorSignIn(mentor, "nobody@example.com");
    await expect(alert(mentor)).toContainText("isn't approved by the Admin");
    expect(new URL(mentor.url()).search).toBe("");
    await mentorSignIn(mentor, null);
    await expect(alert(mentor)).toContainText("cancelled");
    await mentorSignIn(mentor, "admin@example.com");
    await expect(alert(mentor)).toContainText("can't sign in from this page");
    await adminSignIn(mentor, "mentor@example.com");
    await expect(alert(mentor)).toContainText("can't sign in from this page");
    await expect(mentor).toHaveURL(/\/admin\/login$/);
    await userSignIn(child, "mentor@example.com", PASSWORD);
    await expect(alert(child)).toContainText("Check your username and password");
    for (let i = 0; i < 5; i += 1) {
      await userSignIn(child, "someone.else", "wrong password");
      await expect(alert(child)).toContainText("Check your username and password");
    }
    await userSignIn(child, "someone.else", "wrong password"); // locks even though no such account exists
    await expect(alert(child)).toContainText("15 minutes");
    await userSignIn(child, USERNAME, NEW_PASSWORD);
    await expect(row(child, "Fajr")).toContainText("Verified");
    await mentorSignIn(mentor, "mentor@example.com");
    await expect(mentor.getByRole("link", { name: /^Verify/ })).toBeVisible();
  });

  await test.step("Admin reviews a mentor's history, suspends, restores and revokes", async () => {
    const line = row(admin, "Mentor One");
    await admin.reload();
    await go(admin, "mentors");
    await expect(line).not.toContainText("Hasn't signed in yet");
    await admin.getByRole("button", { name: "Suspend" }).click();
    await admin.getByRole("dialog").getByRole("button", { name: "Suspend" }).click();
    await expect(line).toContainText("Suspended");
    await mentor.reload();
    await expect(mentor.locator("#sign-in")).toBeVisible();
    await mentorSignIn(mentor, "mentor@example.com");
    await expect(alert(mentor)).toContainText("access is turned off");
    await line.getByRole("button", { name: "Reinstate" }).click();
    await line.getByRole("button", { name: "Revoke" }).click();
    await admin.getByLabel("Reason").fill("Browser test");
    await admin.getByRole("dialog").getByRole("button", { name: "Revoke" }).click();
    await expect(line).toContainText("Revoked");
    await checkLayout(admin, "mentors-en");
    await line.getByRole("button", { name: "History" }).click();
    for (const text of ["Revoked", "Reinstated", "Suspended", "Authorized"]) await expect(admin.getByRole("dialog").getByText(text, { exact: true }).first()).toBeVisible();
    await checkLayout(admin, "history-en");
    await admin.getByRole("button", { name: "Close", exact: true }).first().click();
    await child.reload();
    await expect(row(child, "Fajr")).toContainText("Verified"); // the mentor's past work remains
  });

  await test.step("Bangla, and every screen size", async () => {
    await child.getByRole("button", { name: "বাংলা" }).click();
    await expect(child.getByText("ফজর", { exact: true })).toBeVisible();
    await go(child, "progress");
    await expect(child.getByTestId("total")).toContainText("২");
    expect(await child.evaluate(() => document.documentElement.lang)).toBe("bn");
    const family = await child.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(family).toContain("Noto Sans Bengali");
    await checkLayout(child, "child-bn");
    await mentor.getByRole("button", { name: "বাংলা" }).click();
    await checkLayout(mentor, "signin-bn");
    await admin.reload();
    await checkLayout(admin, "admin-en");
    await admin.getByRole("button", { name: "বাংলা" }).click();
    await checkLayout(admin, "admin-bn");
  });

  await test.step("Deleting takes two confirmations", async () => {
    await go(admin, "people");
    await row(admin, "আব্দুল্লাহ ক্ষিপ্র").getByRole("button", { name: "মুছুন" }).click();
    await admin.getByRole("button", { name: "এগিয়ে যান" }).click();
    await admin.getByLabel(/DELETE/).fill("DELETE");
    await admin.getByLabel("কারণ").fill("Browser test");
    await admin.getByRole("dialog").getByRole("button", { name: "মুছুন" }).click();
    await expect(admin.getByRole("dialog")).toBeHidden();
    await child.reload();
    await expect(child.locator("#sign-in")).toBeVisible();
  });

  expect(problems).toEqual([]);
});

test("the offline page works, and no personal data is ever cached", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.locator("#sign-in")).toBeVisible();
  const { names, cached } = await page.evaluate(async () => {
    const all = await caches.keys(); // only the current version is kept
    const c = await caches.open(all[0]);
    return { names: all, cached: (await c.keys()).map((r) => new URL(r.url).pathname) };
  });
  expect(names).toEqual([expect.stringMatching(/^salah40-v\d+$/)]);
  expect(cached).toContain("/offline.html");
  expect(cached.filter((p) => p.startsWith("/api") || p === "/")).toEqual([]);
  await context.setOffline(true);
  await page.goto("/");
  await expect(page.getByRole("heading")).toHaveText("ইন্টারনেট নেই");
});

test("a visitor sees the hero in both languages, above a working sign-in", async ({ browser }) => {
  const problems = [];
  const page = await person(browser, problems);
  await page.goto("/");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Salah40");
  await expect(page.getByRole("main").getByText("চিৎমরম মুসলিম পাড়া যুবসমাজ")).toBeVisible();
  await expect(page.getByText("Mentor-verified attendance")).toBeVisible();
  const facebook = page.getByRole("contentinfo").getByRole("link", { name: "Facebook page" });
  await expect(facebook).toHaveAttribute("href", "https://www.facebook.com/profile.php?id=61596996368020");
  await expect(facebook).toHaveAttribute("target", "_blank");
  await expect(facebook).toHaveAttribute("rel", "noopener noreferrer");

  await page.getByRole("button", { name: "বাংলা" }).click();
  await expect(title).toHaveText("সালাহ৪০");
  await expect(page.getByText("মেন্টরের যাচাই করা উপস্থিতি")).toBeVisible();
  await expect(page.getByRole("link", { name: "ফেসবুক পেজ" })).toBeVisible();
  await page.getByRole("button", { name: /^ব্যবহারকারী/ }).click();
  await expect(page.getByLabel("পাসওয়ার্ড", { exact: true })).toBeVisible();
  await expect(title).toHaveCount(1);
  await checkLayout(page, "public-bn");
  expect(problems).toEqual([]);
});

test("the sign-in pages offer only what each person needs", async ({ browser }) => {
  const problems = [];
  const page = await person(browser, problems);
  await page.goto("/");
  await expect(page.getByText("Forgot your password? Ask your mentor.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCSS("background-color", "rgb(229, 35, 42)");
  await checkLayout(page, "signin-user-en");
  await page.getByRole("button", { name: "বাংলা" }).click();
  await checkLayout(page, "signin-user-bn");
  await page.getByRole("button", { name: /^মেন্টর/ }).click();
  const google = page.getByRole("button", { name: "Google দিয়ে সাইন ইন করুন" });
  const box = await google.boundingBox();
  expect(box.height).toBe(48);
  await expect(google).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByText("শুধুমাত্র এডমিন অনুমোদিত জিমেইল দিয়ে প্রবেশ করা যাবে")).toBeVisible();
  await checkLayout(page, "signin-mentor-bn");
  await page.getByRole("button", { name: "English" }).click();
  await checkLayout(page, "signin-mentor-en");
  expect(await page.locator('a[href*="admin"], a[href*="activate"], a[href*="register"], a[href*="invite"]').count()).toBe(0);
  await expect(page.getByRole("link", { name: "Forgot your password?" })).toHaveAttribute("href", "/forgot-password");

  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: "Admin login" })).toBeVisible();
  await checkLayout(page, "admin-login-en");
  await page.getByRole("button", { name: "বাংলা" }).click();
  await expect(page.getByRole("heading", { name: "এডমিন লগইন" })).toBeVisible();
  await checkLayout(page, "admin-login-bn");
  for (const path of ["accept-invite", "activate", "register", "recover"]) expect((await page.request.get(`/${path}`)).status(), path).toBe(404);
  expect(problems).toEqual([]);
});
