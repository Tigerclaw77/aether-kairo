import { chromium } from "playwright";

export class PlaywrightBrowserAdapter {
  constructor(browserConfig) {
    this.config = browserConfig;
    this.browser = null;
  }

  async open() {
    const launchOptions = { headless: this.config.headless };
    if (this.config.channel) launchOptions.channel = this.config.channel;
    if (this.config.executablePath) launchOptions.executablePath = this.config.executablePath;
    this.browser = await chromium.launch(launchOptions);
  }

  async capture({ url, viewport, screenshotPath }) {
    if (!this.browser) throw new Error("Browser adapter must be opened before capture.");
    const context = await this.browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: "reduce",
      colorScheme: "dark"
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.setDefaultNavigationTimeout(this.config.navigationTimeoutMs);
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    page.on("requestfailed", (request) => {
      failedRequests.push({ url: request.url(), failure: request.failure()?.errorText ?? "unknown" });
    });

    try {
      const response = await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => undefined);
      if (this.config.settleMs) await page.waitForTimeout(this.config.settleMs);
      const diagnostics = await collectDiagnostics(page);
      await page.screenshot({ path: screenshotPath, fullPage: true, animations: "disabled" });
      return {
        viewport,
        screenshotPath,
        url: page.url(),
        title: await page.title(),
        httpStatus: response?.status() ?? null,
        consoleErrors: consoleErrors.slice(0, 25),
        failedRequests: failedRequests.slice(0, 25),
        diagnostics
      };
    } finally {
      await context.close();
    }
  }

  async close() {
    await this.browser?.close();
    this.browser = null;
  }
}

async function collectDiagnostics(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    const visible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };
    const visibleElements = Array.from(document.querySelectorAll("body *")).filter(visible);
    const interactive = Array.from(
      document.querySelectorAll("a, button, input, select, textarea, [role='button'], [tabindex]")
    ).filter(visible);
    const unlabeledInteractive = interactive.filter((element) => {
      const text = element.textContent?.trim();
      const label = element.getAttribute("aria-label") || element.getAttribute("title");
      const labelledBy = element.getAttribute("aria-labelledby");
      const inputLabel = element.id ? document.querySelector(`label[for='${CSS.escape(element.id)}']`) : null;
      return !text && !label && !labelledBy && !inputLabel;
    });
    const images = Array.from(document.images).filter(visible);
    const smallTextCount = visibleElements.filter((element) => {
      const text = element.textContent?.trim();
      if (!text || element.children.length > 0) return false;
      return Number.parseFloat(getComputedStyle(element).fontSize) < 12;
    }).length;

    return {
      documentWidth: root.scrollWidth,
      documentHeight: root.scrollHeight,
      viewportWidth: root.clientWidth,
      viewportHeight: root.clientHeight,
      horizontalOverflow: root.scrollWidth > root.clientWidth + 2,
      bodyTextLength: body?.innerText?.trim().length ?? 0,
      visibleElementCount: visibleElements.length,
      interactiveCount: interactive.length,
      unlabeledInteractiveCount: unlabeledInteractive.length,
      imageCount: images.length,
      missingAltImageCount: images.filter((image) => !image.hasAttribute("alt")).length,
      smallTextCount,
      bodyBackground: body ? getComputedStyle(body).backgroundColor : null,
      bodyColor: body ? getComputedStyle(body).color : null,
      bodyFontFamily: body ? getComputedStyle(body).fontFamily : null
    };
  });
}
