import { expect, test } from "@playwright/test";

type WS = {
  cases: { name: string; status: number }[];
  route(name: string): { start: number; names: string[]; location?: string } | undefined;
  blocks(config: string): { start: number; end: number; listen: number[]; names: string[] }[];
};
const ws = (page: import("@playwright/test").Page) => page.evaluate(() => {
  const w = (globalThis as unknown as { ws: WS }).ws;
  return { cases: w.cases, routes: Object.fromEntries(w.cases.map((c) => [c.name, w.route(c.name)])), cfg2: w.blocks("test/configs/2-same_port_different_names.conf") };
});

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  (page as unknown as { errors: string[] }).errors = errors;
  await page.goto("demo/");
  await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
});
test.afterEach(async ({ page }) => { expect((page as unknown as { errors: string[] }).errors).toEqual([]); });

test("every recorded case is listed with the status the server gave", async ({ page }) => {
  const { cases } = await ws(page);
  expect(cases.length).toBeGreaterThanOrEqual(30);
  const status = Object.fromEntries(cases.map((c) => [c.name, c.status]));
  expect(status).toMatchObject({ index: 200, "not-found": 404, "autoindex-off": 403, redirect: 307, "unknown-method": 405, "body-too-big": 413, upload: 201, "delete-gone": 404, "cgi-run": 200 });
  await expect(page.locator("#cases button")).toHaveCount(cases.length);
});

test("the config view picks the server the way the server does", async ({ page }) => {
  const { routes, cfg2 } = await ws(page);
  expect(cfg2.map((b) => b.names)).toEqual([[], ["name", "other_name"], ["hostname"], ["other_name"]]);
  expect(routes["host-default"]!.start).toBe(cfg2[0].start);
  expect(routes["host-name"]!.start).toBe(cfg2[1].start);
  expect(routes["host-hostname"]!.start).toBe(cfg2[2].start);
  expect(routes["host-shared"]!.start).toBe(cfg2[1].start); // first of two servers named other_name
  expect(routes["body-too-big"]!.location).toBe("/post/");
  expect(routes["autoindex-off"]!.location).toBe("/testing_autoindex/403");
});

test("picking a case shows the recorded response and highlights the config @mobile", async ({ page }) => {
  await page.getByRole("button", { name: /a body over the limit/ }).click();
  await expect(page.locator("body")).toHaveAttribute("data-case", "body-too-big");
  await expect(page.locator("#badge")).toHaveText("413 Request Entity Too Large");
  await expect(page.locator("#req")).toContainText("--data 'hello, too long'");
  await expect(page.locator("#res")).toContainText("413 Payload Too Large");
  await expect(page.locator("#conf span.loc").first()).toContainText("location /post/");
  expect(page.url()).toContain("#body-too-big");
});

test("a shared link opens that case", async ({ page }) => {
  await page.goto("demo/#host-name");
  await page.reload();
  await expect(page.locator("body")).toHaveAttribute("data-case", "host-name");
  await expect(page.locator("#where")).toContainText("named name");
  await expect(page.locator("#conf span.head")).toContainText("server {");
  await expect(page.locator("#res")).toContainText("WE WILL USE PHP CGI");
});

test("version stamp", async ({ request }) => {
  const v = await (await request.get("demo/version.json")).json();
  expect(v.sha).toMatch(/^[0-9a-f]{7,40}$/);
  if (process.env.EXPECT_SHA) expect(v.sha).toBe(process.env.EXPECT_SHA);
});
