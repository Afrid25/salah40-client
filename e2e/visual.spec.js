// Every screen, at four widths, in both languages and both themes. Uses the people smoke.spec.js made.
import { expect, test } from "@playwright/test";

const WIDTHS = [320, 375, 768, 1280];
const THEMES = ["light", "dark"];
const LANGUAGES = ["bn", "en"];
const MIN_TARGET = 44;
const SHOTS = process.env.SHOTS; // a folder, when pictures are wanted
const VIEWS = {
  child: ["home", "progress", "ranking", "profile", "settings"],
  // A mentor's pages are routes. DETAIL stands for the first participant listed, REVIEW for their review.
  mentor: ["/mentor", "/mentor/add", "/mentor/participants", "DETAIL", "DETAIL#attendance", "DETAIL#qaza", "DETAIL#login", "DETAIL#profile", "/mentor/verify", "REVIEW", "/mentor/ranking", "/mentor/profile"],
  admin: ["overview", "mentors", "people", "campaign", "reviews", "spot", "results", "audit", "settings"],
};
const GOOGLE = "https://accounts.google.com/**";
const DETAIL = "DETAIL";
const REVIEW = "REVIEW";

/** The address of a view: a route as it is, a view after #, or a participant's page. */
async function addressOf(page, view) {
  const isPerson = view.startsWith(DETAIL) || view === REVIEW;
  if (!isPerson) return view.startsWith("/") ? view : `/#${view}`;
  await page.goto("/mentor/participants");
  const href = await page.locator("main a[href^=\"/mentor/participants/\"]").first().getAttribute("href");
  if (view === REVIEW) return href.replace("/participants/", "/verify/");
  return href + view.slice(DETAIL.length);
}

async function signIn(page, who) {
  await page.goto(who === "admin" ? "/admin/login" : "/");
  if (who === "child") {
    await page.locator("input[name=username]").fill("green.heron");
    await page.locator("input[name=password]").fill("correct horse battery");
    await page.locator("form button[type=submit]").click();
  } else {
    const email = who === "admin" ? "admin@example.com" : "mentor.two@example.com";
    await page.route(GOOGLE, (route) => {
      const asked = new URL(route.request().url()).searchParams;
      const code = Buffer.from(JSON.stringify({ sub: `google-${email}`, email, email_verified: true, name: "G" })).toString("base64url");
      return route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}?${new URLSearchParams({ code, state: asked.get("state") })}` } });
    });
    if (who === "mentor") await page.getByRole("button", { name: /^(Mentor|মেন্টর)/ }).click();
    await page.getByRole("button", { name: /Google/ }).click();
  }
  await expect(page.locator("nav a").first()).toBeAttached();
}

/** What is wrong with the screen as it stands. */
const faults = (page, minimum) => page.evaluate((min) => {
  const found = [];
  const overflow = document.documentElement.scrollWidth - window.innerWidth;
  if (overflow > 0) found.push(`scrolls sideways by ${overflow}px`);
  const visible = (e) => e.checkVisibility() && !e.closest("[aria-hidden=true]");
  const headings = [...document.querySelectorAll("h1")].filter(visible).length;
  if (headings !== 1) found.push(`${headings} main headings`);
  for (const e of document.querySelectorAll("button, a, input, select, summary")) {
    if (!visible(e) || ["radio", "checkbox"].includes(e.type)) continue;
    const { width, height } = e.getBoundingClientRect();
    if (Math.round(height) < min || Math.round(width) < min) found.push(`small target: ${e.outerHTML.slice(0, 60)} ${e.textContent.slice(0, 20)} ${Math.round(width)}x${Math.round(height)}`);
    if (!(e.textContent.trim() || e.getAttribute("aria-label") || e.labels?.length)) found.push(`no name: ${e.outerHTML.slice(0, 80)}`);
  }
  return found;
}, minimum);

async function checkEverywhere(page, name, open, problems) {
  for (const language of LANGUAGES) {
    for (const theme of THEMES) {
      await page.evaluate(([l, t]) => { localStorage.setItem("salah40-lang", l); localStorage.setItem("salah40-theme", t); }, [language, theme]);
      await open();
      await expect(page.locator("[data-slot=skeleton]").filter({ visible: true })).toHaveCount(0);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        for (const fault of await faults(page, MIN_TARGET)) problems.push(`${name} ${language} ${theme} ${width}: ${fault}`);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${language}-${theme}-${width}.png`, fullPage: true });
      }
    }
  }
}

for (const who of ["visitor", ...Object.keys(VIEWS)]) {
  test(`every screen: ${who}`, async ({ page }) => {
    test.setTimeout(480_000); // the mentor has ten pages to check
    const problems = [];
    page.on("pageerror", (e) => problems.push(String(e)));
    page.on("console", (m) => m.type() === "error" && !/status of 4\d\d/.test(m.text()) && problems.push(m.text()));
    if (who === "visitor") {
      await page.goto("/");
      for (const path of ["/", "/admin/login", "/forgot-password", "/reset-password#token=x"]) {
        await checkEverywhere(page, `visitor-${path.replace(/\W+/g, "") || "home"}`, async () => { await page.goto("/offline.html"); await page.goto(path); await expect(page.locator("form, [role=alert]").first()).toBeVisible(); }, problems);
      }
    } else {
      await signIn(page, who);
      // A page left by a redirect stays mounted but hidden, so its heading may still be attached.
      for (const view of VIEWS[who]) {
        const address = await addressOf(page, view);
        await checkEverywhere(page, `${who}-${view.replace(/\W+/g, "-")}`, async () => { await page.goto("/offline.html"); await page.goto(address); await expect(page.locator("main h1").first()).toBeAttached(); await page.waitForTimeout(250); }, problems);
      }
    }
    expect([...new Set(problems)]).toEqual([]);
  });
}
