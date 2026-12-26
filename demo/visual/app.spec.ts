import type { Page } from "@playwright/test";
import {
  expect,
  expectScreenshot,
  openApp,
  resultPane,
  selectTab,
  sourceEditor,
  test,
  transform,
  transformButton,
} from "./support/test";

const WASM_FILE = "**/*.wasm";

const customPreset = (page: Page) => page.getByRole("radio", { name: "Custom", exact: true });
const citationSelect = (page: Page) => page.locator("select").nth(0);
const hanjaSelect = (page: Page) => page.locator("select").nth(1);
const contentTypeSelect = (page: Page) => page.locator("select").nth(2);
const dictionaryButton = (page: Page) => page.getByRole("button", { name: /^Custom dictionary/ });
const dictionaryEditor = (page: Page) => page.getByRole("dialog").getByRole("textbox");

async function openCustomDictionary(page: Page) {
  await customPreset(page).check();
  await dictionaryButton(page).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

test.afterEach(({ pageProblems }, { title }) => {
  if (!title.includes("WASM")) expect(pageProblems).toEqual([]);
});

test.describe("start", () => {
  test("transforms the initial content", { tag: "@mobile" }, async ({ page }) => {
    await openApp(page);

    await expect(transformButton(page)).toBeDisabled();
    await expectScreenshot(page, "initial");
  });

  test("waits for WASM", async ({ page }) => {
    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route(WASM_FILE, async (route) => {
      await released;
      await route.continue();
    });
    await page.goto("./");

    await expect(transformButton(page)).toHaveText("(Loading WASM...)");
    await expect(transformButton(page)).toBeDisabled();
    await expect(page.locator(".tab-pane.active .shiki")).toBeVisible();
    await expectScreenshot(page, "wasm-loading");

    release();
    await expect(transformButton(page)).toHaveText("Transform");
    await expect(resultPane(page).locator("h1")).toBeVisible();
  });

  test("reports that WASM failed to load", { tag: "@mobile" }, async ({ page }) => {
    await page.route(WASM_FILE, (route) =>
      route.fulfill({ body: "broken", contentType: "application/wasm" }),
    );
    await page.goto("./");

    await expect(transformButton(page)).toContainText("(Error: CompileError");
    await expect(transformButton(page)).toBeDisabled();
    await expect(page.locator(".tab-pane.active .shiki")).toBeVisible();
    await expectScreenshot(page, "wasm-error");
  });

  test("shows plain text while the highlighter is missing", async ({ page }) => {
    await page.route("**/assets/github-light-*.js", (route) => route.abort());
    await page.route("**/assets/xml-*.js", (route) => route.abort());
    await page.route("**/assets/markdown-*.js", (route) => route.abort());
    await page.goto("./");
    await expect(resultPane(page).locator("h1")).toBeVisible();
    await expectScreenshot(page, "without-highlighter");

    await selectTab(page, "HTTP");
    await selectTab(page, "Code");
    await expect(page.locator(".shiki")).toHaveCount(0);
    await expectScreenshot(page, "without-highlighter-code");
  });
});

test.describe("tabs", () => {
  for (const name of ["HTML", "HTTP", "WASM", "Node.js", "Python"]) {
    test(`source as ${name}`, async ({ page }) => {
      await openApp(page);
      await selectTab(page, name);

      await expectScreenshot(page, `source-${name.toLowerCase().replace(".", "")}`);
    });
  }

  for (const name of ["HTTP", "WASM", "Python"]) {
    test(`source as ${name} with custom options`, { tag: "@mobile" }, async ({ page }) => {
      await openCustomDictionary(await openedApp(page));
      await dictionaryEditor(page).fill("漢字 → 한짜");
      await page.keyboard.press("Escape");
      await selectTab(page, name);
      const pane = page.locator(".tab-pane.active > div").first();
      await pane.evaluate((element) => element.scrollTo(0, element.scrollHeight));

      await expectScreenshot(page, `source-${name.toLowerCase()}-custom`);
    });
  }

  test("result as code", async ({ page }) => {
    await openApp(page);
    await selectTab(page, "Code");

    await expect(resultPane(page).locator(".shiki")).toBeVisible();
    await expectScreenshot(page, "result-code");
  });

  test("move with the keyboard", { tag: "@mobile" }, async ({ page }) => {
    await openApp(page);
    const tab = (name: string) => page.getByRole("tab", { name, exact: true });
    const expectSelected = async (name: string) => {
      await expect(tab(name)).toBeFocused();
      await expect(tab(name)).toHaveAttribute("aria-selected", "true");
    };
    await tab("Markdown").focus();

    await page.keyboard.press("ArrowRight");
    await expectSelected("HTML");
    await expectScreenshot(page, "tab-focused");
    await page.keyboard.press("ArrowDown");
    await expectSelected("HTTP");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowUp");
    await expectSelected("Markdown");
    await page.keyboard.press("ArrowLeft");
    await expectSelected("Python");
    await page.keyboard.press("ArrowRight");
    await expectSelected("Markdown");

    await expect(tab("HTML")).toHaveAttribute("tabindex", "-1");
    await expect(tab("Render")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Markdown" })).toBeVisible();
  });
});

test("a tab fades in with motion", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, reducedMotion: "no-preference" });
  const page = await openedApp(await context.newPage());
  await page.evaluate(() => {
    const transitions: string[] = [];
    Object.assign(window, { transitions });
    document.addEventListener("transitionrun", ({ target, propertyName }) => {
      const element = target as Element;
      if (element.matches(".tab-pane.active")) transitions.push(propertyName);
    });
  });
  await selectTab(page, "Code");

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { transitions: string[] }).transitions))
    .toEqual(["opacity"]);
  await context.close();
});

test.describe("editor", () => {
  test("highlights and transforms what is typed", { tag: "@mobile" }, async ({ page }) => {
    await openApp(page);
    await sourceEditor(page).fill("");
    await sourceEditor(page).pressSequentially('## 漢字\n\n- "引用" -> `code`...');

    await expect(transformButton(page)).toBeEnabled();
    await expectScreenshot(page, "typed-markdown");
    await transform(page);
    await expect(resultPane(page).locator("h2")).toHaveText("한자");
    await expectScreenshot(page, "typed-markdown-transformed");
  });

  test("keeps the caret where the text is typed", async ({ page }) => {
    await openApp(page);
    await sourceEditor(page).fill("ab");
    await sourceEditor(page).press("ArrowLeft");
    await sourceEditor(page).pressSequentially("xyz");

    await expect(sourceEditor(page)).toHaveValue("axyzb");
  });

  test("returns to the unchanged state when an edit is undone by hand", async ({ page }) => {
    await openApp(page);
    await sourceEditor(page).focus();
    await page.keyboard.press("Control+End");
    await page.keyboard.type("x");
    await expect(transformButton(page)).toBeEnabled();
    await page.keyboard.press("Backspace");

    await expect(transformButton(page)).toBeDisabled();
  });

  test("replaces the Markdown source when the HTML is edited", async ({ page }) => {
    await openApp(page);
    await selectTab(page, "HTML");
    await sourceEditor(page).fill('<p title="제목">國語 <b>굵게</b><br>둘째 줄</p>');
    await expectScreenshot(page, "typed-html");
    await transform(page);
    await expect(resultPane(page).locator("p")).toContainText("국어 굵게");

    await selectTab(page, "Markdown");
    await expect(sourceEditor(page)).toHaveValue(/^\(HTML cannot be reverted to Markdown\./);
    await expectScreenshot(page, "html-not-reverted");

    await sourceEditor(page).fill("새 글");
    await selectTab(page, "HTML");
    await expect(sourceEditor(page)).toHaveValue("<p>새 글</p>\n");
  });

  test("does not run scripts of the source", async ({ page }) => {
    await openApp(page);
    await selectTab(page, "HTML");
    await sourceEditor(page).fill(
      [
        "<style>.styled { color: rgb(1, 2, 3); }</style>",
        '<p class="styled" onmouseover="window.hacked = true">글</p>',
        '<img src="data:," alt="그림" onerror="window.hacked = true">',
        '<a href="javascript:window.hacked = true">링크</a>',
        "<script>window.hacked = true;</script>",
      ].join(""),
    );
    await transform(page);

    await expect(resultPane(page).locator("p")).toHaveCSS("color", "rgb(1, 2, 3)");
    await expect(resultPane(page).getByRole("img")).toHaveAttribute("alt", "그림");
    await resultPane(page).locator("p").hover();
    await resultPane(page).getByText("링크").dispatchEvent("click");
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => "hacked" in window)).toBe(false);
  });

  test("scrolls the highlighted text with the input", async ({ page }) => {
    await openApp(page);
    await sourceEditor(page).evaluate((element) => element.scrollTo(120, 300));

    await expect
      .poll(() =>
        page
          .locator(".tab-pane.active .highlighted-editor__highlight")
          .evaluate((element) => [element.scrollLeft, element.scrollTop]),
      )
      .toEqual([120, 300]);
    await expectScreenshot(page, "editor-scrolled");

    await page.keyboard.press("Tab");
    await sourceEditor(page).evaluate((element: HTMLTextAreaElement) => {
      element.focus({ preventScroll: true });
      element.setSelectionRange(400, 400);
      document.execCommand("insertText", false, "x");
      element.scrollTo(120, 300);
    });
    await expectScreenshot(page, "editor-scrolled-after-edit");
  });

  test("hides the highlight while an IME composes", async ({ page }) => {
    await openApp(page);
    const highlight = page.locator(".tab-pane.active .highlighted-editor__highlight");
    await sourceEditor(page).fill("");
    const session = await page.context().newCDPSession(page);
    await session.send("Input.imeSetComposition", {
      text: "한",
      selectionStart: 1,
      selectionEnd: 1,
    });

    await expect(highlight).toHaveCount(0);
    await expect(sourceEditor(page)).toHaveValue("한");
    await expect(sourceEditor(page)).not.toHaveClass(/--overlay/);

    await session.send("Input.insertText", { text: "한글" });
    await expect(highlight).toHaveText("한글");
    await expect(sourceEditor(page)).toHaveValue("한글");
    await expect(sourceEditor(page)).toHaveClass(/--overlay/);
  });
});

test.describe("content type", () => {
  for (const [value, name] of [
    ["text/plain", "plain"],
    ["text/markdown", "markdown"],
    ["application/xhtml+xml", "xhtml"],
  ]) {
    test(value, async ({ page }) => {
      await openApp(page);
      await sourceEditor(page).fill("# 漢字\n\n첫 줄 <<冊>>\n둘째 줄...\n");
      await contentTypeSelect(page).selectOption(value);
      await transform(page);
      await expect(resultPane(page)).toContainText("한자");
      await expectScreenshot(page, `type-${name}`);

      await selectTab(page, "Code");
      await expectScreenshot(page, `type-${name}-code`);
    });
  }

  test("leaving HTML closes its tab", async ({ page }) => {
    await openApp(page);
    await selectTab(page, "HTML");
    await contentTypeSelect(page).selectOption("text/plain");

    await expect(page.getByRole("tab", { name: "Text", exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("tab")).toHaveText([
      "Text",
      "HTTP",
      "WASM",
      "Node.js",
      "Python",
      "Render",
      "Code",
    ]);

    await contentTypeSelect(page).selectOption("text/html");
    await expect(page.getByRole("tab").nth(1)).toHaveText("HTML");
    await selectTab(page, "HTML");
    await expect(sourceEditor(page)).toHaveValue(/^<h1>/);
  });
});

test.describe("options", () => {
  test("North Korean preset", async ({ page }) => {
    await openApp(page);
    await page.getByRole("radio", { name: "North Korean" }).check();
    await transform(page);

    await expectScreenshot(page, "preset-ko-kp");
  });

  test("custom preset starts with the default options", { tag: "@mobile" }, async ({ page }) => {
    await openApp(page);
    await customPreset(page).check();

    await expectScreenshot(page, "preset-custom");
  });

  test("every custom option can change", { tag: "@mobile" }, async ({ page }) => {
    await openApp(page);
    await customPreset(page).check();
    await page.getByRole("radio", { name: "Guillemets" }).check();
    await page.getByRole("checkbox", { name: "Ellipsis" }).uncheck();
    await page.getByRole("checkbox", { name: "Em dash" }).uncheck();
    await page.getByRole("checkbox", { name: "Bidirection" }).uncheck();
    await citationSelect(page).selectOption("CornerBracketsWithCite");
    await hanjaSelect(page).selectOption("HanjaInRuby");
    await page.getByRole("checkbox", { name: "Initial Sound Law" }).uncheck();
    await page.getByRole("checkbox", { name: "South Korean Standard Dictionary" }).uncheck();
    await page.getByRole("radio", { name: "Vertical" }).check();
    await transform(page);
    await expect(resultPane(page).locator("ruby").first()).toBeVisible();
    await expectScreenshot(page, "custom-changed");

    await page.getByRole("radio", { name: "South Korean", exact: true }).check();
    await expect(page.getByRole("radio", { name: "Guillemets" })).not.toBeChecked();
    await expect(page.getByRole("radio", { name: "Guillemets" })).toBeDisabled();
    await customPreset(page).check();
    await expect(page.getByRole("radio", { name: "Guillemets" })).toBeChecked();
    await expect(citationSelect(page)).toHaveValue("CornerBracketsWithCite");
    await expect(hanjaSelect(page)).toHaveValue("HanjaInRuby");
  });

  test("custom options can be turned off", async ({ page }) => {
    await openApp(page);
    await customPreset(page).check();
    await page.getByRole("radio", { name: "Curved quotes with <q>" }).check();
    await page.getByRole("checkbox", { name: "Arrow" }).uncheck();
    await citationSelect(page).selectOption("");
    await hanjaSelect(page).selectOption("");
    await page.getByRole("radio", { name: "As is" }).check();

    await expect(page.getByRole("checkbox", { name: "Bidirection" })).toBeDisabled();
    await expect(dictionaryButton(page)).toBeDisabled();
    await transform(page);
    await expectScreenshot(page, "custom-off");

    await page.getByRole("checkbox", { name: "Arrow" }).check();
    await expect(page.getByRole("checkbox", { name: "Double" })).toBeChecked();
    await hanjaSelect(page).selectOption("HangulOnly");
    await expect(page.getByRole("checkbox", { name: "Initial Sound Law" })).toBeChecked();
    await expect(
      page.getByRole("checkbox", { name: "South Korean Standard Dictionary" }),
    ).not.toBeChecked();
  });
});

test.describe("custom dictionary", () => {
  test("reads the entries while they are typed", { tag: "@mobile" }, async ({ page }) => {
    await openCustomDictionary(await openedApp(page));
    await expect(page.getByRole("dialog")).toBeFocused();
    await expectScreenshot(page, "dictionary-empty", { fullPage: false });

    await dictionaryEditor(page).pressSequentially("漢字\n");
    await expect(dictionaryEditor(page)).toHaveValue("漢字 → ");
    await dictionaryEditor(page).pressSequentially("한짜\n國語->궁어");
    await expect(dictionaryEditor(page)).toHaveValue("漢字 → 한짜\n國語 → 궁어");
    await expect(page.locator(".modal-title")).toHaveText("Custom hanja readings (2)");
    await expectScreenshot(page, "dictionary-filled", { fullPage: false });

    await page.locator(".modal-footer").getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(dictionaryButton(page)).toHaveText("Custom dictionary (2)");

    await sourceEditor(page).fill("漢字 國語");
    await transform(page);
    await expect(resultPane(page).locator("p")).toHaveText("한짜 궁어");
    await expectScreenshot(page, "dictionary-used");

    await dictionaryButton(page).click();
    await expect(dictionaryEditor(page)).toHaveValue("漢字 → 한짜\n國語 → 궁어\n");
  });

  test("shows the normalized text even when the entries stay the same", async ({ page }) => {
    await openCustomDictionary(await openedApp(page));
    await dictionaryEditor(page).fill("漢 -> 한");
    await expect(dictionaryEditor(page)).toHaveValue("漢 → 한");
    await dictionaryEditor(page).fill("漢->한");

    await expect(dictionaryEditor(page)).toHaveValue("漢 → 한");
  });

  test("closes with Escape, the close button, and a click outside", async ({ page }) => {
    await openCustomDictionary(await openedApp(page));
    const dialog = page.getByRole("dialog");
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator(".modal-backdrop")).toHaveCount(0);
    await expect(page.locator("body")).toHaveCSS("overflow", "visible");
    await expect(dictionaryButton(page)).toBeFocused();

    await dictionaryButton(page).click();
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await expect(dialog).toHaveCount(0);

    await dictionaryButton(page).click();
    await expect(dialog).toBeVisible();
    await dialog.locator(".modal-body").click({ position: { x: 5, y: 5 } });
    await expect(dialog).toBeVisible();
    await page.mouse.click(2, 200);
    await expect(dialog).toHaveCount(0);
    await expectScreenshot(page, "dictionary-closed");
  });

  test("keeps the focus off the page behind it", async ({ page }) => {
    await openCustomDictionary(await openedApp(page));
    const isFocusBehind = () =>
      page.evaluate(() => {
        const { activeElement } = document;
        return (
          activeElement !== document.body && !activeElement?.closest('dialog, [role="dialog"]')
        );
      });

    for (const key of ["Tab", "Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      await expect.poll(isFocusBehind).toBe(false);
    }
  });

  test.describe("with motion", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });

    test("fades and slides in and out", async ({ page }) => {
      await openApp(page);
      await page.evaluate(() => {
        const transitions = new Set<string>();
        Object.assign(window, { transitions });
        document.addEventListener("transitionrun", ({ target, propertyName }) => {
          const { classList } = target as Element;
          for (const name of ["modal", "modal-backdrop", "modal-dialog"]) {
            if (classList.contains(name)) transitions.add(`${name} ${propertyName}`);
          }
        });
      });
      const takeTransitions = () =>
        page.evaluate(() => {
          const { transitions } = window as unknown as { transitions: Set<string> };
          const taken = [...transitions].sort();
          transitions.clear();
          return taken;
        });
      const expected = ["modal opacity", "modal-backdrop opacity", "modal-dialog transform"];

      await openCustomDictionary(page);
      await expect.poll(takeTransitions).toEqual(expected);
      await page.waitForTimeout(400);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(await takeTransitions()).toEqual(expected);
    });
  });
});

async function openedApp(page: Page): Promise<Page> {
  await openApp(page);
  return page;
}
