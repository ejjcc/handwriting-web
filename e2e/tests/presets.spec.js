const { test, expect, openHome, setNumber } = require("./fixtures");

test.describe("预设与设置存取", () => {
  test("服务端预设用于初始排版和重置，已有设置可以继续使用", async ({ page }) => {
    await page.route("**/api/default_preset", (route) =>
      route.fulfill({ json: { preset: "smallUnderlined" } }),
    );
    await openHome(page);

    const fontSize = page.getByTestId("font-size-input");
    await expect(page.getByTestId("builtin-preset-select")).toHaveValue("smallUnderlined");
    await expect(fontSize).toHaveValue("70");
    await expect(page.getByTestId("font-select")).toHaveJSProperty("selectedOptions.0.text", "云烟体.ttf");

    await setNumber(page, "font-size-input", 123);
    await page.getByTestId("text-input").fill("测试正文");
    await page.reload();
    await expect(fontSize).toHaveValue("123");

    await page.getByTestId("reset-settings-btn").click();
    await expect(fontSize).toHaveValue("70");
    await expect(page.getByTestId("text-input")).toHaveValue("测试正文");
  });

  test("页码默认开启，关闭后刷新仍然有效，重置可以恢复", async ({ page }) => {
    await openHome(page);
    const pageNumbers = page.getByTestId("page-numbers-toggle");

    await expect(pageNumbers).toBeChecked();
    await pageNumbers.uncheck();
    await page.reload();
    await expect(pageNumbers).not.toBeChecked();

    await page.getByTestId("reset-settings-btn").click();
    await expect(pageNumbers).toBeChecked();
  });

  test("内置预设：一键套用小字加下划线（云烟体）", async ({ page }) => {
    await openHome(page);
    const presetSelect = page.getByTestId("builtin-preset-select");
    await expect(presetSelect).toBeEnabled();

    await presetSelect.selectOption("smallUnderlined");

    await expect(page.getByText("已应用预设")).toBeVisible();
    await expect(page.getByTestId("font-size-input")).toHaveValue("70");
    await expect(page.getByTestId("width-input")).toHaveValue("2481");
    await expect(page.getByTestId("height-input")).toHaveValue("3507");
    await expect(page.getByTestId("font-select")).toHaveJSProperty("selectedOptions.0.text", "云烟体.ttf");
  });

  test("保存 / 重置 / 载入设置", async ({ page }) => {
    await openHome(page);
    await setNumber(page, "font-size-input", 123);

    await page.getByTestId("save-settings-btn").click();
    await expect(page.getByText("预设设置保存成功！")).toBeVisible();

    await page.getByTestId("reset-settings-btn").click();
    await expect(page.getByTestId("font-size-input")).toHaveValue("124");

    await page.getByTestId("load-settings-btn").click();
    await expect(page.getByText("预设设置加载成功！")).toBeVisible();
    await expect(page.getByTestId("font-size-input")).toHaveValue("123");
  });

  test("没有保存过设置时载入给出提示", async ({ page }) => {
    await openHome(page);

    await page.getByTestId("load-settings-btn").click();

    await expect(page.getByText("没有找到保存的预设设置")).toBeVisible();
  });
});
