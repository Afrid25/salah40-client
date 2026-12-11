import { expect, test } from "@playwright/test";
import * as OTPAuth from "otpauth";

const PASSWORD = "correct horse battery";
const secrets = new Map();
const totp = (secret, timestamp = Date.now()) => new OTPAuth.TOTP({ secret: OTPAuth.Secret.fromBase32(secret) }).generate({ timestamp });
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

async function linkFor(request, email, page = "accept-invite") {
  const find = async () => {
    const mail = await (await request.get("http://127.0.0.1:4101")).json();
    return mail.findLast((m) => m.to === email && m.text.includes(`/${page}#`))?.text.match(/https?:\/\/\S+?(\/\S+#\S+)/)[1];
  };
  await expect.poll(find).toBeTruthy();
  return find();
}

async function acceptInvite(page, link) {
  await page.goto(link);
  await page.getByLabel(/New password/).fill(PASSWORD);
  await page.getByRole("button", { name: "Activate account" }).click();
  await setUpAuthenticator(page);
}

async function setUpAuthenticator(page) {
  await page.getByRole("button", { name: "Continue" }).click();
  secrets.set(page, await page.locator("code").innerText());
  await page.getByLabel("Code").fill(totp(secrets.get(page)));
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByRole("button", { name: "I've saved them" }).click();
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

async function checkBottomBar(page, labels) {
  await page.setViewportSize({ width: 375, height: 800 });
  const bar = page.getByRole("navigation", { name: "Menu" });
  await expect(bar.getByRole("listitem")).toHaveText(labels);
  const box = await bar.boundingBox();
  expect(Math.round(box.y + box.height)).toBe(800);
  for (const tab of await bar.getByRole("listitem").all()) expect((await tab.boundingBox()).height).toBeGreaterThanOrEqual(44);
}

const row = (page, text) => page.getByRole("listitem").filter({ hasText: text });

test("the whole campaign, from first invitation to a verified prayer", async ({ browser, request }) => {
  const problems = [];
  const [admin, mentor, child] = [await person(browser, problems), await person(browser, problems), await person(browser, problems)];

  await test.step("Admin signs up, starts a cycle and authorizes a mentor", async () => {
    await acceptInvite(admin, await linkFor(request, "admin@example.com"));
    await checkBottomBar(admin, ["Overview", "Mentors", "Participants", "Campaign", "More"]);
    await go(admin, "campaign");
    await admin.getByLabel("Start date").fill(today());
    await admin.getByRole("button", { name: "Start the campaign" }).click();
    await expect(admin.getByText("Cycle 1")).toBeVisible();
    await go(admin, "mentors");
    await admin.getByLabel("Name").fill("Mentor One");
    await admin.getByLabel("Email").fill("mentor@example.com");
    await admin.getByRole("button", { name: "Authorize a mentor" }).click();
    await expect(row(admin, "Mentor One")).toContainText("Invitation pending");
    await admin.getByRole("button", { name: "More" }).click();
    await admin.getByRole("dialog").getByRole("link", { name: "Audit log" }).click();
    await expect(admin.getByText("MENTOR_AUTHORIZED")).toBeVisible();
  });

  await test.step("Mentor joins, adds a child and records Fajr", async () => {
    await acceptInvite(mentor, await linkFor(request, "mentor@example.com"));
    await mentor.getByLabel("Name").fill("আব্দুল্লাহ ক্ষিপ্র");
    await mentor.getByLabel("Date of birth").fill(`${Number(today().slice(0, 4)) - 10}-01-01`);
    await mentor.getByRole("button", { name: "Add participant" }).click();
    await mentor.getByRole("button", { name: "আব্দুল্লাহ ক্ষিপ্র" }).click();
    await row(mentor.getByRole("dialog"), "Fajr").getByRole("button", { name: "Record" }).click();
    await mentor.getByRole("button", { name: "Mosque, in congregation" }).click();
    await expect(mentor.getByRole("alert").filter({ hasText: "consent" })).toBeVisible();

    // Consent is recorded by the Admin, never the mentor
    await admin.reload();
    await go(admin, "people");
    await expect(admin.getByText("Consent needed")).toBeVisible();
    await expect(admin.getByRole("button", { name: "Activation code" })).toBeHidden();
    await admin.getByRole("button", { name: "Consent", exact: true }).click();
    await checkLayout(admin, "consent-en");
    await admin.getByLabel("Date on the form").fill(today());
    await admin.getByLabel(/checked the signed form/).check();
    await admin.getByRole("button", { name: "Record consent" }).click();
    await expect(admin.getByText("Consent needed")).toBeHidden();

    await mentor.reload();
    await mentor.getByRole("button", { name: "আব্দুল্লাহ ক্ষিপ্র" }).click();
    await row(mentor.getByRole("dialog"), "Fajr").getByRole("button", { name: "Record" }).click();
    await mentor.getByRole("button", { name: "Mosque, in congregation" }).click();
    await expect(row(mentor.getByRole("dialog"), "Fajr")).toContainText("Verified");
  });

  await test.step("A child who is too old is refused", async () => {
    await mentor.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    await mentor.getByLabel("Name").fill("Older");
    await mentor.getByLabel("Date of birth").fill(`${Number(today().slice(0, 4)) - 17}-01-01`);
    await mentor.getByRole("button", { name: "Add participant" }).click();
    await expect(mentor.getByRole("alert").filter({ hasText: "7–15" })).toBeVisible();
  });

  let lines;
  await test.step("Admin issues a code; the child activates and keeps their history", async () => {
    await admin.reload();
    await go(admin, "people");
    await admin.getByRole("button", { name: "Activation code" }).click();
    const codes = admin.getByRole("dialog").locator("p.font-mono");
    await expect(codes).toHaveCount(2);
    lines = await codes.allInnerTexts();
    await child.goto("/activate");
    await child.getByLabel("Participant code").fill(lines[0]);
    await child.getByLabel("Activation code").fill(lines[1]);
    await child.getByLabel(/New password/).fill("my password");
    await child.getByRole("button", { name: "Activate account" }).click();
    await expect(row(child, "Fajr")).toContainText("Verified");
    await checkBottomBar(child, ["Home", "Progress", "Ranking", "Profile"]);
    await go(child, "ranking");
    const top = row(child, "(you)");
    await expect(top).toContainText(/P-[A-Z2-9]{5}/);
    await expect(child.getByText("আব্দুল্লাহ ক্ষিপ্র")).toHaveCount(0); // never a real name

    await admin.getByRole("button", { name: "Close", exact: true }).first().click();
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
    await expect(child.getByText("Falcon")).toBeVisible();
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
    await checkBottomBar(mentor, ["Home", "Verify", "Ranking", "Profile"]);
    await go(mentor, "verify");
    await mentor.getByRole("button", { name: "Accept" }).click();
    await expect(mentor.getByText("Nothing here yet")).toBeVisible();
    await child.reload();
    await expect(child.getByTestId("total")).toContainText("2");
    await expect(child.getByTestId("mosque")).toContainText("1");
    await expect(child.getByTestId("home")).toContainText("1");
  });

  await test.step("A mentor who lost their phone and password recovers both", async () => {
    await go(admin, "mentors");
    await admin.getByRole("button", { name: "Lost phone" }).click();
    await admin.getByLabel(/checked who they are/).check();
    await admin.getByLabel("Reason").fill("Met in person");
    await admin.getByLabel("Your own authenticator code").fill(totp(secrets.get(admin), Date.now() + 30_000));
    await admin.getByRole("button", { name: "Send link" }).click();
    await expect(admin.getByRole("dialog")).toBeHidden();

    await go(mentor, "profile");
    await mentor.getByRole("button", { name: "Sign out" }).click();
    await expect(mentor.locator("#sign-in")).toBeVisible();
    await checkLayout(mentor, "signin-en");
    await mentor.getByRole("button", { name: /^Mentor/ }).click();
    await mentor.getByRole("link", { name: /Forgot your password/ }).click();
    await mentor.locator('input[name="email"]').fill("mentor@example.com");
    await mentor.getByRole("button", { name: "Send link" }).click();
    await expect(mentor.getByText(/emailed a link/)).toBeVisible();
    await mentor.goto(await linkFor(request, "mentor@example.com", "reset-password"));
    await mentor.getByLabel(/New password/).fill("another long password");
    await mentor.getByRole("button", { name: "Save" }).click();
    await expect(mentor.getByText("Your password has been changed.")).toBeVisible();

    await mentor.goto(await linkFor(request, "mentor@example.com", "recover"));
    await mentor.getByLabel("Password").fill("another long password");
    await mentor.getByRole("button", { name: "Continue" }).click();
    await expect(mentor.getByText("Set up two-step sign-in")).toBeVisible();
    await setUpAuthenticator(mentor);
    await expect(mentor.getByRole("link", { name: "Verify" })).toBeVisible();
  });

  await test.step("The account type chosen at sign-in gives nobody extra access", async () => {
    const code = lines[0];
    const signIn = async (page, choice, id, password) => {
      await page.goto("/");
      await page.getByRole("button", { name: choice }).click();
      await page.getByLabel(/^Email/).fill(id);
      await page.getByLabel("Password", { exact: true }).fill(password);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
    };
    await go(child, "profile");
    await child.getByRole("button", { name: "Sign out" }).click();
    await expect(child.locator("#sign-in")).toBeVisible();
    await signIn(child, /^Mentor/, "nobody@example.com", "my password");
    await expect(child.getByRole("alert").filter({ hasText: /./ })).toContainText("Couldn't sign you in");
    await signIn(child, /^User/, "mentor@example.com", "another long password");
    await expect(child.getByRole("alert").filter({ hasText: /./ })).toContainText("Couldn't sign you in");
    // Even a tampered request: the server refuses a participant's details on the Mentor choice.
    const status = await child.evaluate(async (loginId) => (await fetch("/api/legacy-auth/login", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accountType: "MENTOR", loginId, password: "my password" }),
    })).status, code);
    expect(status).toBe(401);
    await signIn(child, /^User/, code, "my password");
    await expect(row(child, "Fajr")).toContainText("Verified");
  });

  await test.step("Admin reviews a mentor's history, suspends, restores and revokes", async () => {
    const line = row(admin, "Mentor One");
    await admin.reload();
    await go(admin, "mentors");
    await expect(line).toContainText("Invitation accepted");
    await admin.getByRole("button", { name: "Suspend" }).click();
    await admin.getByRole("dialog").getByRole("button", { name: "Suspend" }).click();
    await expect(line).toContainText("Suspended");
    await mentor.reload();
    await expect(mentor.locator("#sign-in")).toBeVisible();
    await line.getByRole("button", { name: "Reinstate" }).click();
    await line.getByRole("button", { name: "Revoke" }).click();
    await admin.getByLabel("Reason").fill("Browser test");
    await admin.getByRole("dialog").getByRole("button", { name: "Revoke" }).click();
    await expect(line).toContainText("Revoked");
    await expect(line).toContainText("1 need a new mentor");
    await checkLayout(admin, "mentors-en");
    await line.getByRole("button", { name: "History" }).click();
    for (const text of ["Revoked", "Reinstated", "Suspended", "Verified email", "Authorized"]) await expect(admin.getByRole("dialog").getByText(text, { exact: true })).toBeVisible();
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
    await admin.getByRole("button", { name: "মুছুন" }).click();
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
  const cached = await page.evaluate(async () => {
    const c = await caches.open("salah40-v1");
    return (await c.keys()).map((r) => new URL(r.url).pathname);
  });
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
