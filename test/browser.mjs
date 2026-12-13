import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";
import jsQR from "jsqr";
import { PNG } from "pngjs";

const directory = await mkdtemp(join(tmpdir(), "kino-browser-"));
const backend = resolve("../kino_backend");
const base = "http://127.0.0.1:3300";
const api = "http://127.0.0.1:4400";
const browserPath =
  process.env.BROWSER_PATH ||
  [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ].find(existsSync);
const password = "browser-test-password";
const servers = [];
let browser;

function start(script, args, cwd, env) {
  const child = spawn(process.execPath, [script, ...args], {
    cwd,
    env: { ...process.env, ...env },
    stdio: "inherit",
    windowsHide: true,
  });
  servers.push(child);
}

async function ready(url) {
  for (let i = 0; i < 70; i++) {
    const stopped = servers.find(
      (child) => child.exitCode !== null || child.signalCode !== null,
    );
    if (stopped)
      throw new Error(
        "A test server exited with " +
          (stopped.exitCode ?? stopped.signalCode) +
          " while waiting for " +
          url,
      );
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(2500) })).ok) return;
    } catch {}
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error("Server did not start: " + url);
}

// Браузер бо Backend-и ҷудогона ва файли муваққатӣ кор мекунад.
try {
  start("src/server.js", [], backend, {
    PORT: "4400",
    DATA_FILE: join(directory, "cinema.json"),
    FRONTEND_URL: base,
    ADMIN_EMAIL: "test@example.com",
    ADMIN_PASSWORD: password,
    AUTH_SECRET: "browser-test-secret",
  });
  await ready(api + "/movies");
  start(
    "node_modules/next/dist/bin/next",
    ["start", "-H", "127.0.0.1", "-p", "3300"],
    resolve(),
    { API_URL: api },
  );
  await ready(base + "/login");
  browser = await chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: ["--disable-gpu"],
  });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 900 },
  });
  async function checkFieldFocus(field) {
    await field.focus();
    assert.deepEqual(
      await field.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          active: document.activeElement === element,
          ring: style.outlineWidth,
          offset: style.outlineOffset,
        };
      }),
      { active: true, ring: "2px", offset: "-2px" },
    );
  }
  // Дастрасии тасвирҳо ҷудогона санҷида мешавад.
  await page.route("https://image.tmdb.org/**", (route) => route.abort());
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Now showing" }).waitFor();
  await page.getByRole("textbox", { name: "Search movies" }).fill("Inception");
  await page.locator(".movie-card").nth(1).waitFor({ state: "hidden" });
  assert.equal(await page.locator(".movie-card").count(), 1);
  await checkFieldFocus(page.getByRole("combobox", { name: "Genre" }));
  await page.getByRole("combobox", { name: "Genre" }).selectOption("Comedy");
  await page.getByText("No films match your filters.").waitFor();
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await checkFieldFocus(page.getByLabel("Show date"));
  const hallType = page.getByRole("combobox", { name: "Hall type" });
  for (const type of ["Standard", "PRO", "VIP"]) {
    await hallType.selectOption(type);
    const tags = page.locator(".ticket-card .hall-type");
    await tags
      .filter({ hasText: new RegExp("^" + type + "$") })
      .first()
      .waitFor();
    assert.ok((await tags.allTextContents()).every((tag) => tag === type));
  }
  await hallType.selectOption("");
  await page.getByRole("button", { name: "Hot tickets" }).click();
  await page.locator(".ticket-card .hot").first().waitFor();
  await page
    .locator(".ticket-card")
    .first()
    .getByRole("link", { name: "Book now" })
    .click();
  const dateSelect = page.getByLabel("Date", { exact: true });
  const hallSelect = page.getByLabel("Hall", { exact: true });
  const timeSelect = page.getByLabel("Time", { exact: true });
  const originalDate = await dateSelect.inputValue();
  const originalHall = await hallSelect.inputValue();
  const originalSession = await timeSelect.inputValue();
  const dates = await dateSelect
    .locator("option:not([disabled])")
    .allTextContents();
  assert.ok(originalDate && originalHall && originalSession);
  const otherDate = dates.find((date) => date !== originalDate);
  assert.ok(otherDate);
  await dateSelect.selectOption(otherDate);
  assert.notEqual(await timeSelect.inputValue(), originalSession);
  await dateSelect.selectOption(originalDate);
  await hallSelect.selectOption(originalHall);
  await timeSelect.selectOption(originalSession);
  await page.getByRole("button", { name: /^A1, front/ }).click();
  await page.getByRole("button", { name: /^C1, middle/ }).click();
  await page.getByLabel("Name", { exact: true }).fill("Browser Customer");
  await page.getByLabel("Phone", { exact: true }).fill("+992900000000");
  await page.getByRole("button", { name: "Book now" }).click();
  await page.waitForURL("**/success");
  await page.getByRole("heading", { name: "Booking confirmed" }).waitFor();
  const code = await page.locator(".receipt code").innerText();
  const qr = PNG.sync.read(await page.locator(".qr").screenshot());
  assert.equal(
    jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height)?.data,
    code,
  );
  await page.reload();
  assert.equal(await page.locator(".receipt code").innerText(), code);
  console.log(
    "PASS catalogue, all hall types, showtime selection, multi-seat booking, receipt refresh and decoded QR",
  );

  await page.goto(base + "/admin");
  await page.waitForURL("**/login");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  const login = await fetch(api + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "test@example.com", password }),
  });
  const { token } = await login.json();
  const stats = await (
    await fetch(api + "/admin/statistics", {
      headers: { Authorization: "Bearer " + token },
    })
  ).json();
  assert.equal(
    await page
      .locator(".stat")
      .filter({ hasText: "Booked Tickets" })
      .locator("strong")
      .innerText(),
    String(stats.bookedTickets),
  );
  await page.getByRole("link", { name: "Bookings", exact: true }).click();
  await page.getByRole("textbox", { name: "Search bookings" }).fill(code);
  await page.getByRole("button", { name: "View", exact: true }).click();
  await page.getByRole("dialog").getByText("Browser Customer").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await page.getByLabel("Ticket status").selectOption("true");
  await page
    .getByRole("cell", { name: "Booked", exact: true })
    .first()
    .waitFor();

  const nav = (label) =>
    page
      .getByRole("navigation", { name: "Admin navigation" })
      .getByRole("link", { name: label, exact: true })
      .click();
  const dialog = () => page.getByRole("dialog");
  const fill = async (values) => {
    for (const [label, value] of Object.entries(values))
      await dialog().getByLabel(label, { exact: true }).fill(value);
  };
  const choose = async (label, option) => {
    await dialog().getByRole("combobox", { name: label }).click();
    await page.getByRole("option", { name: option, exact: true }).click();
  };
  const save = async () => {
    await dialog().getByRole("button", { name: "Save", exact: true }).click();
    await dialog().waitFor({ state: "hidden" });
  };
  async function remove(row) {
    await row.getByRole("button", { name: "Delete" }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await row.waitFor({ state: "hidden" });
  }
  await nav("Movies");
  await page.getByRole("button", { name: "Add movie" }).click();
  await fill({
    Title: "Browser Film",
    Description: "Integration fixture",
    "Poster URL": "/test.png",
    "Banner URL": "/wide.png",
    Genre: "Drama",
    "Duration (minutes)": "90",
    "Release year": "2024",
    "Age rating": "12+",
    Language: "Tajik",
  });
  await save();
  await page
    .getByRole("row")
    .filter({ hasText: "Browser Film" })
    .getByRole("button", { name: "Edit" })
    .click();
  await fill({ Title: "Browser Film Updated" });
  await save();

  await nav("Halls");
  await page.getByRole("button", { name: "Add hall" }).click();
  await fill({
    "Hall name": "Browser Hall",
    Rows: "3",
    "Seats per row": "4",
    "Front rows": "1",
    "Middle rows": "1",
    "Back rows": "1",
  });
  await choose("Type", "VIP");
  await dialog().getByLabel("Seat map").waitFor();
  await save();
  const hall = page.getByRole("row").filter({ hasText: "Browser Hall" });
  await hall.getByRole("button", { name: "Edit" }).click();
  await fill({ "Hall name": "Browser Hall Updated" });
  await save();
  await hall.getByRole("button", { name: "View seats" }).click();
  await dialog().getByLabel("Seat map").waitFor();
  await page.keyboard.press("Escape");

  await nav("Sessions");
  await page.getByText("Page 1 of 2").waitFor();
  await page.getByRole("button", { name: "Next page" }).click();
  await page.getByText("Page 2 of 2").waitFor();
  await page.getByRole("button", { name: "Previous page" }).click();
  await page.getByText("Page 1 of 2").waitFor();
  await page.getByRole("button", { name: "Add session" }).click();
  await choose("Movie", "Browser Film Updated");
  await choose("Hall", "Browser Hall Updated");
  const date = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  await fill({
    Date: date,
    "Start time (Dushanbe)": "17:30",
    "front price (TJS)": "30",
    "middle price (TJS)": "50",
    "back price (TJS)": "40",
  });
  await save();
  await page
    .getByLabel("Filter by movie")
    .selectOption({ label: "Browser Film Updated" });
  const session = page
    .getByRole("row")
    .filter({ hasText: "Browser Film Updated" });
  await session.getByRole("button", { name: "Edit" }).click();
  await fill({ "front price (TJS)": "31" });
  await save();
  await session.getByText(/front: 31/).waitFor();
  await session.getByRole("button", { name: "View seats" }).click();
  await dialog().getByLabel("Seat map").waitFor();
  await page.keyboard.press("Escape");
  await remove(session);
  await nav("Halls");
  await remove(
    page.getByRole("row").filter({ hasText: "Browser Hall Updated" }),
  );
  await nav("Movies");
  await remove(
    page.getByRole("row").filter({ hasText: "Browser Film Updated" }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Admin has horizontal page overflow",
  );
  await page.getByRole("button", { name: "Logout" }).click();
  await page.waitForURL("**/login");
  await page.goto(base + "/admin/tickets");
  await page.waitForURL("**/login");
  console.log(
    "PASS protected navigation, login, logout, dashboard totals, bookings, ticket status and all three CRUD screens",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/tickets", "/login"]) {
    await page.goto(base + path);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path + " has horizontal page overflow",
    );
  }
  const [movie] = await (await fetch(api + "/movies")).json();
  await page.goto(base + "/movies/" + movie.id);
  await page.getByLabel("Seat map").waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log("PASS mobile catalogue, tickets, login and seat map");

  // Режим ва забон аз навигатсия ва навсозии саҳифа мегузаранд.
  await page.goto(base);
  await page.getByRole("heading", { name: "Now showing" }).waitFor();
  // Ҳалқа танҳо дар рӯи қуттӣ мемонад, ҳам бо муш ва ҳам бо клавиатура.
  async function checkGroupedFocus() {
    const search = page.getByRole("textbox", { name: "Search movies" });
    const select = page.getByRole("combobox", { name: "Language" });
    for (const input of [search, select]) {
      const previous = input === search ? "Browse films" : "Tickets";
      await page.getByRole("link", { name: previous, exact: true }).focus();
      await page.keyboard.press("Tab");
      const focus = await input.evaluate((element) => ({
        active: document.activeElement === element,
        inside: getComputedStyle(element).outlineStyle,
        shadow: getComputedStyle(element).boxShadow,
        outside: getComputedStyle(element.parentElement).outlineWidth,
      }));
      assert.deepEqual(focus, {
        active: true,
        inside: "none",
        shadow: "none",
        outside: "2px",
      });
    }
    await search.click();
    assert.equal(
      await search.evaluate(
        (element) => getComputedStyle(element.parentElement).outlineWidth,
      ),
      "2px",
    );
  }
  await checkGroupedFocus();

  const dark = await page
    .locator(".cinema")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  assert.notEqual(
    await page
      .locator(".cinema")
      .evaluate((element) => getComputedStyle(element).backgroundColor),
    dark,
  );
  await checkGroupedFocus();
  console.log(
    "PASS single focus ring on search and language controls in both themes",
  );
  const language = page.locator(".preference-language select:visible");
  await language.selectOption("tg");
  await page.getByRole("heading", { name: "Ҳоло дар кинотеатр" }).waitFor();
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("lang"), "tg");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await language.selectOption("ru");
  await page.getByRole("heading", { name: "Сейчас в кино" }).waitFor();
  await page.goto(base + "/login");
  assert.equal(await page.locator("html").getAttribute("lang"), "ru");
  assert.equal(await language.inputValue(), "ru");
  await language.selectOption("en");
  await page.getByRole("heading", { name: "Staff sign in" }).waitFor();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log(
    "PASS Tajik, Russian and English, light/dark colors, and persistence across routes and reload",
  );

  // Autofill-и браузерро барои email ва парол бе профили воқеӣ тақлид мекунад.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  try {
    await page.getByRole("heading", { name: "Staff sign in" }).waitFor();
    const backgrounds = [];
    for (const theme of ["dark", "light"]) {
      if (theme === "light")
        await page
          .getByRole("button", { name: "Switch to light mode" })
          .click();
      const { root } = await cdp.send("DOM.getDocument");
      for (const selector of ["#login-email", "#login-password"]) {
        const field = page.locator(selector);
        await checkFieldFocus(field);
        const expectedInk = await field.evaluate((element) => getComputedStyle(element).color);
        const { nodeId } = await cdp.send("DOM.querySelector", {
          nodeId: root.nodeId,
          selector,
        });
        await cdp.send("CSS.forcePseudoState", {
          nodeId,
          forcedPseudoClasses: ["autofill"],
        });
        const style = await field.evaluate((element) => {
          const computed = getComputedStyle(element);
          return {
            fill: computed.webkitTextFillColor,
            shadow: computed.boxShadow,
          };
        });
        assert.equal(style.fill, expectedInk);
        assert.match(style.shadow, /100px inset/);
        if (selector === "#login-email") backgrounds.push(style.shadow);
        await cdp.send("CSS.forcePseudoState", {
          nodeId,
          forcedPseudoClasses: [],
        });
      }
    }
    assert.notEqual(backgrounds[0], backgrounds[1]);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.locator("#login-email[aria-invalid=true]").waitFor();
    assert.equal(
      await page.locator("#login-email").getAttribute("aria-describedby"),
      "login-email-error",
    );
  } finally {
    await cdp.detach();
  }
  console.log(
    "PASS input focus, themed autofill, and associated validation message",
  );

  // Сеанси муваққатиро пур карда, ҳолати интерфейсро месанҷад.
  const [hot] = await (await fetch(api + "/tickets?hot=true")).json();
  const map = await (
    await fetch(api + "/sessions/" + hot.id + "/seats")
  ).json();
  const fillSeats = await fetch(api + "/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: hot.id,
      customerName: "Test group",
      phone: "+992900000001",
      seats: map.seats
        .filter((seat) => !seat.booked)
        .map((seat) => seat.seatId),
    }),
  });
  assert.equal(fillSeats.status, 201);
  await page.goto(base + "/tickets");
  const soldCard = page
    .locator(".ticket-card")
    .filter({
      has: page.locator(
        'time[datetime="' + hot.date + "T" + hot.startTime + '+05:00"]',
      ),
    })
    .filter({
      has: page.getByRole("heading", { name: hot.movieTitle, exact: true }),
    });
  await soldCard.getByRole("button", { name: "Sold out" }).waitFor();
  assert.ok(
    await soldCard.getByRole("button", { name: "Sold out" }).isDisabled(),
  );
  await page.getByRole("checkbox", { name: "Available only" }).check();
  await soldCard.waitFor({ state: "hidden" });
  await page.locator(".ticket-card").first().waitFor();

  // Қатъи кӯтоҳи шабакаро барои skeleton, хато ва Retry тақлид мекунад.
  await page.route("**/tickets", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await new Promise((done) => setTimeout(done, 400));
    await route.abort();
  });
  await page.getByRole("button", { name: "Hot tickets" }).click();
  await page.getByLabel("Loading tickets").waitFor();
  await page.getByText("Could not load tickets", { exact: true }).waitFor();
  await page.unroute("**/tickets");
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByText("No hot tickets right now", { exact: true }).waitFor();
  console.log(
    "PASS sold out state, availability filter, loading skeleton and retry after network failure",
  );
} finally {
  await browser?.close();
  for (const server of servers.toReversed()) {
    if (server.exitCode !== null) continue;
    const closed = once(server, "exit");
    server.kill();
    await closed;
  }
  await rm(directory, { recursive: true, force: true });
}
