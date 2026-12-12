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
const browserPath = process.env.BROWSER_PATH || [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find(existsSync);
const password = "browser-test-password";
const servers = [];
let browser;

function start(script, args, cwd, env) {
  const child = spawn(process.execPath, [script, ...args], { cwd, env: { ...process.env, ...env }, stdio: "inherit", windowsHide: true });
  servers.push(child);
}

async function ready(url) {
  for (let i = 0; i < 70; i++) {
    const stopped = servers.find((child) => child.exitCode !== null || child.signalCode !== null);
    if (stopped) throw new Error("A test server exited with " + (stopped.exitCode ?? stopped.signalCode) + " while waiting for " + url);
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
    PORT: "4400", DATA_FILE: join(directory, "cinema.json"), FRONTEND_URL: base,
    ADMIN_EMAIL: "test@example.com", ADMIN_PASSWORD: password, AUTH_SECRET: "browser-test-secret",
  });
  await ready(api + "/movies");
  start("node_modules/next/dist/bin/next", ["start", "-H", "127.0.0.1", "-p", "3300"], resolve(), { API_URL: api });
  await ready(base + "/login");
  browser = await chromium.launch({ executablePath: browserPath, headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  // Дастрасии тасвирҳо ҷудогона санҷида мешавад.
  await page.route("https://image.tmdb.org/**", (route) => route.abort());
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Now showing" }).waitFor();
  await page.getByRole("textbox", { name: "Search movies" }).fill("Inception");
  await page.locator(".movie-card").nth(1).waitFor({ state: "hidden" });
  assert.equal(await page.locator(".movie-card").count(), 1);
  await page.getByRole("combobox", { name: "Genre" }).selectOption("Comedy");
  await page.getByText("No films match your filters.").waitFor();
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await page.getByRole("button", { name: "Hot tickets" }).click();
  await page.locator(".ticket-card .hot").first().waitFor();
  await page.locator(".ticket-card").first().getByRole("link", { name: "Book now" }).click();
  await page.getByRole("button", { name: /^A1, front/ }).click();
  await page.getByRole("button", { name: /^C1, middle/ }).click();
  await page.getByLabel("Name", { exact: true }).fill("Browser Customer");
  await page.getByLabel("Phone", { exact: true }).fill("+992900000000");
  await page.getByRole("button", { name: "Book now" }).click();
  await page.waitForURL("**/success");
  await page.getByRole("heading", { name: "Booking confirmed" }).waitFor();
  const code = await page.locator(".receipt code").innerText();
  const qr = PNG.sync.read(await page.locator(".qr").screenshot());
  assert.equal(jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height)?.data, code);
  await page.reload();
  assert.equal(await page.locator(".receipt code").innerText(), code);
  console.log("PASS catalogue, seat selection, booking, receipt refresh and decoded QR");

  await page.goto(base + "/admin");
  await page.waitForURL("**/login");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  const login = await fetch(api + "/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "test@example.com", password }) });
  const { token } = await login.json();
  const stats = await (await fetch(api + "/admin/statistics", { headers: { Authorization: "Bearer " + token } })).json();
  assert.equal(await page.locator(".stat").filter({ hasText: "Booked Tickets" }).locator("strong").innerText(), String(stats.bookedTickets));
  await page.getByRole("link", { name: "Bookings", exact: true }).click();
  await page.getByRole("textbox", { name: "Search bookings" }).fill(code);
  await page.getByRole("button", { name: "View", exact: true }).click();
  await page.getByRole("dialog").getByText("Browser Customer").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await page.getByLabel("Ticket status").selectOption("true");
  await page.getByRole("cell", { name: "Booked", exact: true }).first().waitFor();

  const nav = (label) => page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: label, exact: true }).click();
  const dialog = () => page.getByRole("dialog");
  const fill = async (values) => {
    for (const [label, value] of Object.entries(values)) await dialog().getByLabel(label, { exact: true }).fill(value);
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
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete", exact: true }).click();
    await row.waitFor({ state: "hidden" });
  }
  await nav("Movies");
  await page.getByRole("button", { name: "Add movie" }).click();
  await fill({ Title: "Browser Film", Description: "Integration fixture", "Poster URL": "/test.png", "Banner URL": "/wide.png",
    Genre: "Drama", "Duration (minutes)": "90", "Release year": "2024", "Age rating": "12+", Language: "Tajik" });
  await save();
  await page.getByRole("row").filter({ hasText: "Browser Film" }).getByRole("button", { name: "Edit" }).click();
  await fill({ Title: "Browser Film Updated" });
  await save();

  await nav("Halls");
  await page.getByRole("button", { name: "Add hall" }).click();
  await fill({ "Hall name": "Browser Hall", Rows: "3", "Seats per row": "4", "Front rows": "1", "Middle rows": "1", "Back rows": "1" });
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
  await page.getByRole("button", { name: "Add session" }).click();
  await choose("Movie", "Browser Film Updated");
  await choose("Hall", "Browser Hall Updated");
  const date = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  await fill({ Date: date, "Start time (Dushanbe)": "17:30", "front price (TJS)": "30", "middle price (TJS)": "50", "back price (TJS)": "40" });
  await save();
  await page.getByLabel("Filter by movie").selectOption({ label: "Browser Film Updated" });
  const session = page.getByRole("row").filter({ hasText: "Browser Film Updated" });
  await session.getByRole("button", { name: "Edit" }).click();
  await fill({ "front price (TJS)": "31" });
  await save();
  await session.getByText(/front: 31/).waitFor();
  await session.getByRole("button", { name: "View seats" }).click();
  await dialog().getByLabel("Seat map").waitFor();
  await page.keyboard.press("Escape");
  await remove(session);
  await nav("Halls");
  await remove(page.getByRole("row").filter({ hasText: "Browser Hall Updated" }));
  await nav("Movies");
  await remove(page.getByRole("row").filter({ hasText: "Browser Film Updated" }));
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Admin has horizontal page overflow");
  await page.getByRole("button", { name: "Logout" }).click();
  await page.waitForURL("**/login");
  await page.goto(base + "/admin/tickets");
  await page.waitForURL("**/login");
  console.log("PASS protected navigation, login, logout, dashboard totals, bookings, ticket status and all three CRUD screens");

  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/tickets", "/login"]) {
    await page.goto(base + path);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + " has horizontal page overflow");
  }
  const [movie] = await (await fetch(api + "/movies")).json();
  await page.goto(base + "/movies/" + movie.id);
  await page.getByLabel("Seat map").waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log("PASS mobile catalogue, tickets, login and seat map");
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
