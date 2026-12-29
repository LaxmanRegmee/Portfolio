import { expect, test, type Page } from "@playwright/test";

async function waitReady(page: Page) {
  await page.goto("/");
  await page.waitForFunction(
    () =>
      (window as unknown as { __infiniteStack?: { switchPhase: unknown } })
        .__infiniteStack &&
      !(window as unknown as { __infiniteStack: { switchPhase: unknown } })
        .__infiniteStack.switchPhase,
  );
}

function stackState(page: Page) {
  return page.evaluate(() => {
    const stack = (
      window as unknown as {
        __infiniteStack: {
          goal: number;
          progress: number;
          activeTab: string;
        };
      }
    ).__infiniteStack;
    const front = document.querySelector(".card.is-front");
    return {
      goal: stack.goal,
      progress: stack.progress,
      activeTab: stack.activeTab,
      frontReveal: front?.getAttribute("data-reveal") ?? null,
      frontFlipped: front?.classList.contains("flipped") ?? false,
      stageInert: document
        .getElementById("stage")
        ?.hasAttribute("inert") ?? false,
    };
  });
}

async function tapFrontCard(page: Page) {
  const box = await page.locator(".card.is-front").boundingBox();
  if (!box) throw new Error("front card has no bounding box");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test("wheel scroll moves the stack and settles", async ({ page }) => {
  await waitReady(page);
  const before = (await stackState(page)).goal;
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 600);
  await expect
    .poll(async () => (await stackState(page)).goal)
    .not.toBe(before);
  await expect
    .poll(
      async () => {
        const state = await stackState(page);
        return Math.abs(state.progress - state.goal) < 0.01;
      },
      { timeout: 10_000 },
    )
    .toBe(true);
});

test("tap on a front flip card flips it", async ({ page }) => {
  await waitReady(page);
  await page.keyboard.press("ArrowDown");
  await expect
    .poll(async () => (await stackState(page)).frontReveal)
    .toBe("flip");
  await tapFrontCard(page);
  await expect
    .poll(async () => (await stackState(page)).frontFlipped)
    .toBe(true);
});

test("tap on a front page card opens the sheet, close restores background", async ({
  page,
}) => {
  await waitReady(page);
  await tapFrontCard(page);
  await expect(locator(page)).toBeVisible({ timeout: 8_000 });
  expect((await stackState(page)).stageInert).toBe(true);

  await page.getByRole("button", { name: /Close/ }).first().click();
  await page.waitForSelector(".page-overlay", { state: "detached", timeout: 8_000 });
  expect((await stackState(page)).stageInert).toBe(false);
});

function locator(page: Page) {
  return page.locator(".page-overlay.is-live");
}

test("tab tap during a tab switch interrupts at once", async ({ page }) => {
  await waitReady(page);
  await page.locator('#nav button[data-tab="info"]').click();
  await page.locator('#nav button[data-tab="projects"]').click();
  await expect
    .poll(async () => (await stackState(page)).activeTab, { timeout: 2_000 })
    .toBe("projects");
});

test("grabber drag down closes the sheet on mobile", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile project only");
  await waitReady(page);
  await tapFrontCard(page);
  await expect(locator(page)).toBeVisible({ timeout: 8_000 });

  const grabber = page.locator(".page-grabber");
  await expect(grabber).toBeVisible();
  const box = await grabber.boundingBox();
  if (!box) throw new Error("grabber has no bounding box");
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX, startY + 160, { steps: 12 });
  await page.mouse.up();

  await page.waitForSelector(".page-overlay", {
    state: "detached",
    timeout: 10_000,
  });
});
