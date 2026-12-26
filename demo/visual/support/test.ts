import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test as base, expect, type Page } from "@playwright/test";

const require = createRequire(import.meta.url);

const FONT_ORIGIN = "https://visual-test-fonts.invalid";
const SANS = "Visual Test Sans";
const EDITOR_FIRST_FONT = "SFMono-Regular";

const SYSTEM_FONT_REPLACEMENT_CSS = [
  fontFaceCss("noto-sans-kr", SANS),
  fontFaceCss("noto-sans-kr", EDITOR_FIRST_FONT),
  // A later face wins where the ranges overlap, so Latin text stays monospaced.
  fontFaceCss("noto-sans-mono", EDITOR_FIRST_FONT),
  `:root { --bs-font-sans-serif: "${SANS}"; --bs-font-monospace: "${EDITOR_FIRST_FONT}"; }`,
].join("\n");

export const test = base.extend<{ pageProblems: string[] }>({
  pageProblems: async ({ page }, provide) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    await provide(problems);
  },
  page: async ({ page }, provide) => {
    await page.route("**/seonbi-rs/", async (route) => {
      const response = await route.fetch();
      const html = await response.text();
      await route.fulfill({
        response,
        body: html.replace("</head>", `<style>${SYSTEM_FONT_REPLACEMENT_CSS}</style></head>`),
      });
    });
    await page.route(`${FONT_ORIGIN}/**`, (route) => {
      const [, name, file] = new URL(route.request().url()).pathname.split("/");
      return route.fulfill({
        path: path.join(fontPackageDir(name), "files", path.basename(file)),
        contentType: "font/woff2",
        headers: { "access-control-allow-origin": "*" },
      });
    });
    await provide(page);
  },
});

export { expect };

export function transformButton(page: Page) {
  return page.locator("button.btn-lg");
}

export function sourceEditor(page: Page) {
  return page.locator(".tab-pane.active .highlighted-editor__input");
}

export function resultPane(page: Page) {
  return page.locator(".tab-content").nth(1).locator(".tab-pane.active");
}

export async function openApp(page: Page) {
  await page.goto("./");
  await expect(transformButton(page)).toHaveText("Transform");
  await expect(resultPane(page).locator("h1")).toBeVisible();
  await expect(page.locator(".tab-pane.active .shiki")).toBeVisible();
}

export async function selectTab(page: Page, name: string) {
  const tab = page.getByRole("tab", { name, exact: true });
  const { height } = (await tab.boundingBox())!;
  const bottomLeftBesideGitHubCorner = { x: 4, y: height - 4 };
  await tab.click({ position: bottomLeftBesideGitHubCorner });
}

export async function transform(page: Page) {
  await transformButton(page).click();
  await expect(transformButton(page)).toBeDisabled();
}

export async function expectScreenshot(page: Page, name: string, { fullPage = true } = {}) {
  await page.mouse.move(0, 0);
  await reshapeResultText(page);
  await page.evaluate(async () => {
    // Reading layout makes the browser request the fonts for new text.
    document.body.getBoundingClientRect();
    await document.fonts.ready;
    if (Array.from(document.fonts).some((face) => face.status === "error")) {
      throw new Error("Visual tests could not load their fonts.");
    }
  });
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage });
}

async function reshapeResultText(page: Page) {
  await page.evaluate(() => {
    const result = document.querySelectorAll<HTMLElement>(".tab-content")[1];
    result.style.display = "none";
    result.getBoundingClientRect();
    result.style.display = "";
  });
}

function fontPackageDir(name: string): string {
  return path.dirname(require.resolve(`@fontsource-variable/${name}/package.json`));
}

function fontFaceCss(name: string, family: string): string {
  return readFileSync(path.join(fontPackageDir(name), "wght.css"), "utf8")
    .replaceAll(/font-family: .*;/g, `font-family: "${family}";`)
    .replaceAll("url(./files/", `url(${FONT_ORIGIN}/${name}/`);
}
