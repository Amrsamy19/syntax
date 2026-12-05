import { expect, test } from "@playwright/test";

test.describe("Syntax Docs E2E", () => {
  test("responsive layouts at 320px, 768px, 1024px, and 1440px have zero horizontal overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/en", "/en/playground", "/en/javascript/basics/functions"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `horizontal overflow on ${route} at ${width}px`).toBe(false);
      }
    }
    expect(errors).toEqual([]);
  });

  test("JavaScript and TypeScript topic pages render distinct content, references, and playbox", async ({
    page,
  }) => {
    await page.goto("/en/javascript/basics/functions");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Functions");
    await expect(page.getByText("MDN: Functions guide")).toBeVisible();

    await page.getByRole("button", { name: "Edit & try" }).first().click();
    const playbox = page.getByRole("textbox").first();
    await playbox.fill('console.log("Playbox works!", 42);');
    await page.getByRole("button", { name: "Run code" }).first().click();
    await expect(page.getByText("Console output:")).toBeVisible();
    await expect(page.getByText("Playbox works! 42")).toBeVisible();

    await page.getByRole("button", { name: "Mark as learned" }).click();
    await expect(page.getByRole("button", { name: "Learned", exact: true })).toBeVisible();

    await page.goto("/en/typescript/advanced/generics");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Generics");
    await expect(page.getByText("TypeScript Handbook: Generics")).toBeVisible();
  });

  test("Arabic locale switches to RTL and renders Arabic content", async ({ page }) => {
    await page.goto("/en/javascript/basics/variables-and-constants");
    await page.getByRole("button", { name: "AR", exact: true }).click();

    await expect(page).toHaveURL(/\/ar\/javascript\/basics\/variables-and-constants/, {
      timeout: 15_000,
    });
    await expect(page.locator(".app-shell")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("المتغيرات والثوابت");
  });

  test("Cmd+K search modal finds topics and navigates on Enter", async ({ page }) => {
    await page.goto("/en");
    await page.keyboard.press("Control+k");
    const combobox = page.getByRole("combobox");
    await expect(combobox).toBeVisible();
    await combobox.fill("generics");
    await expect(page.getByRole("option", { name: /TS.*Generics/ })).toBeVisible();
    await page.getByRole("option", { name: /TS.*Generics/ }).click();
    await expect(page).toHaveURL(/\/en\/typescript\/advanced\/generics/, { timeout: 15_000 });
  });

  test("/admin renders Payload CMS login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator("input[name='email'], input[type='email']")).toBeVisible();
  });

  test("dedicated Playground tab highlights and runs JS/TS code", async ({ page }) => {
    await page.goto("/en");
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("button", { name: "Playground", exact: true })
      .click();
    await expect(page).toHaveURL(/\/en\/playground/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Code Playground");

    const editor = page.getByLabel("Interactive playground editor");
    await editor.fill('const greet = (n) => "Hi " + n;\nconsole.log(greet("Syntax"));');
    await page.getByRole("button", { name: "Run code" }).click();
    await expect(page.getByText("Hi Syntax")).toBeVisible();
    await expect(page.getByRole("button", { name: "Snap PNG" })).toBeVisible();
  });

  test("Compare mode, Coding Challenge, Diagram, Bookmarks, Cheat Sheets, and Python track work", async ({
    page,
  }) => {
    await page.goto("/en/javascript/basics/functions");
    await page.getByRole("button", { name: "Compare JS | TS" }).first().click();
    await expect(page.locator(".code-compare-grid")).toBeVisible();

    const challengeEditor = page.getByLabel("Complete the multiply helper");
    await challengeEditor.fill("function multiply(a, b) { return a * b; }");
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.getByText("All tests passed!")).toBeVisible();

    await page.getByRole("button", { name: "Bookmark" }).click();
    await expect(page.getByRole("button", { name: "Saved", exact: true })).toBeVisible();

    await page.goto("/en/javascript/advanced/promises-and-async");
    await expect(page.getByText("Step 1 / 4")).toBeVisible();
    await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByText("Step 2 / 4")).toBeVisible();

    await page.goto("/en/cheatsheets");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quick Cheat Sheets");
    await expect(page.getByRole("button", { name: /All \(12\)/ })).toBeVisible();
    await page.getByRole("searchbox", { name: "Filter cheat sheets..." }).fill("Generics");
    await expect(page.getByRole("heading", { name: "Generics & keyof Constraints" })).toBeVisible();

    await page.goto("/en/python/basics/py-variables");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Variables & Dynamic Types");
  });

  test("Sandbox hardening: infinite loop times out, output caps, and storage/network are blocked", async ({
    page,
  }) => {
    await page.goto("/en/playground");
    const editor = page.getByLabel("Interactive playground editor");

    // Switch to JS
    await page.getByRole("button", { name: "Language", exact: true }).click();
    await page.getByRole("option", { name: /JavaScript/ }).click();

    // 1. Infinite loop times out without freezing the page
    await editor.fill("while (true) {}");
    await page.getByRole("button", { name: "Run code" }).click();
    await expect(page.getByText(/Execution timed out/)).toBeVisible({ timeout: 6_000 });

    // 2. Output cap prevents flood from freezing UI
    await editor.fill("for (let i = 0; i < 2000; i++) console.log(i);");
    await page.getByRole("button", { name: "Run code" }).click();
    await expect(page.getByText("... [output truncated]")).toBeVisible({ timeout: 5_000 });

    // 3. Storage, parent, and network access are blocked
    await editor.fill(
      'console.log(typeof localStorage, typeof document, typeof window);\ntry { fetch("/api/search?q=a"); } catch (e) { console.log(e.message); }'
    );
    await page.getByRole("button", { name: "Run code" }).click();
    await expect(page.getByText("undefined undefined undefined")).toBeVisible();
    await expect(page.getByText("Network access is blocked in the sandbox.")).toBeVisible();
  });
});
