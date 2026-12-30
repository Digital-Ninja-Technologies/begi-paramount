/**
 * Reusable Playwright visual QA runner for Begi Paramount UI changes.
 *
 * Usage:
 *   pnpm ui:verify /referral /referral/sign-up --out <dir>
 *   pnpm ui:verify / --base-url http://localhost:4321 --out <dir>
 *   pnpm ui:verify /referral/portal --wait 1000 --out <dir>
 */
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";

function resolveChromiumExecutablePath(): string | undefined {
  const envPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (envPath && existsSync(envPath)) return envPath;

  const defaultPath = chromium.executablePath();
  if (defaultPath && existsSync(defaultPath)) return undefined;

  const cacheDir =
    process.env.PLAYWRIGHT_BROWSERS_PATH ||
    (process.platform === "darwin"
      ? path.join(os.homedir(), "Library", "Caches", "ms-playwright")
      : path.join(os.homedir(), ".cache", "ms-playwright"));

  if (!existsSync(cacheDir)) return undefined;

  const shellDirs = readdirSync(cacheDir)
    .filter((name) => name.startsWith("chromium_headless_shell-"))
    .sort((a, b) => {
      const revA = Number(a.split("-").pop() ?? 0);
      const revB = Number(b.split("-").pop() ?? 0);
      return revB - revA;
    });

  const candidates = [
    "chrome-headless-shell-mac-arm64/chrome-headless-shell",
    "chrome-headless-shell-mac-x64/chrome-headless-shell",
    "chrome-headless-shell-linux/chrome-headless-shell",
  ];

  for (const dir of shellDirs) {
    for (const rel of candidates) {
      const full = path.join(cacheDir, dir, rel);
      if (existsSync(full)) return full;
    }
  }

  return undefined;
}

interface Options {
  routes: string[];
  dark: boolean;
  outDir: string;
  baseUrl: string;
  waitMs: number;
}

function parseArgs(argv: string[]): Options {
  const routes: string[] = [];
  let dark = false;
  let outDir = ".ui-verify";
  let baseUrl = "http://localhost:3000";
  let waitMs = 600;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg === "--dark") {
      dark = true;
    } else if (arg === "--out") {
      outDir = argv[i + 1] ?? outDir;
      i += 1;
    } else if (arg === "--base-url") {
      baseUrl = (argv[i + 1] ?? baseUrl).replace(/\/+$/, "");
      i += 1;
    } else if (arg === "--wait") {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed >= 0) waitMs = parsed;
      i += 1;
    } else if (arg === "-h" || arg === "--help") {
      printUsage();
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      routes.push(arg.startsWith("/") ? arg : `/${arg}`);
    }
  }

  if (routes.length === 0) {
    printUsage();
    process.exit(1);
  }

  return { routes, dark, outDir, baseUrl, waitMs };
}

function printUsage() {
  console.log(
    "Usage: pnpm ui:verify <route...> [--base-url <url>] [--dark] [--out <dir>] [--wait <ms>]",
  );
  console.log(
    "  Examples:\n    pnpm ui:verify /referral /referral/sign-up\n    pnpm ui:verify / /divisions --base-url http://localhost:4321",
  );
}

function slugForRoute(route: string): string {
  const clean = route
    .replace(/^\/+/, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return clean || "home";
}

async function ensureServerReachable(baseUrl: string) {
  try {
    const res = await fetch(`${baseUrl}/`, {
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok || res.status < 500) return;
  } catch {
    // Fall through to helpful error
  }
  console.error(
    `Local app is not reachable at ${baseUrl}. Start it with "pnpm --filter @begi-paramount/referral-portal dev" (or pass --base-url) first.`,
  );
  process.exit(1);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  await ensureServerReachable(opts.baseUrl);

  mkdirSync(opts.outDir, { recursive: true });
  const colorScheme = opts.dark ? "dark" : "light";

  const failures: string[] = [];
  const savedFiles: string[] = [];

  const executablePath = resolveChromiumExecutablePath();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
  });

  try {
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
      colorScheme,
      locale: "en-NG",
      timezoneId: "Africa/Lagos",
    });
    const dPage = await desktopCtx.newPage();

    let currentLabel = "";
    dPage.on("pageerror", (err) => {
      failures.push(`[desktop ${currentLabel}] pageerror: ${err.message}`);
    });
    dPage.on("console", (msg) => {
      if (msg.type() === "error") {
        failures.push(`[desktop ${currentLabel}] console.error: ${msg.text()}`);
      }
    });

    for (const route of opts.routes) {
      currentLabel = route;
      const slug = slugForRoute(route);
      await dPage.goto(`${opts.baseUrl}${route}`, {
        waitUntil: "load",
        timeout: 60000,
      });
      await dPage.waitForTimeout(opts.waitMs);

      const overflow = await dPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      if (overflow) {
        failures.push(`[desktop ${route}] horizontal overflow detected`);
      }

      const foldPath = path.join(opts.outDir, `${slug}-desktop.png`);
      const fullPath = path.join(opts.outDir, `${slug}-desktop-full.png`);
      await dPage.screenshot({ path: foldPath, fullPage: false });
      await dPage.screenshot({ path: fullPath, fullPage: true });
      savedFiles.push(foldPath, fullPath);
      console.log(`desktop ${route} -> overflow=${overflow}`);
    }
    await desktopCtx.close();

    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme,
      locale: "en-NG",
      timezoneId: "Africa/Lagos",
    });
    const mPage = await mobileCtx.newPage();

    mPage.on("pageerror", (err) => {
      failures.push(`[mobile ${currentLabel}] pageerror: ${err.message}`);
    });
    mPage.on("console", (msg) => {
      if (msg.type() === "error") {
        failures.push(`[mobile ${currentLabel}] console.error: ${msg.text()}`);
      }
    });

    for (const route of opts.routes) {
      currentLabel = route;
      const slug = slugForRoute(route);
      await mPage.goto(`${opts.baseUrl}${route}`, {
        waitUntil: "load",
        timeout: 60000,
      });
      await mPage.waitForTimeout(opts.waitMs);

      const overflow = await mPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      if (overflow) {
        failures.push(`[mobile ${route}] horizontal overflow detected`);
      }

      const mobilePath = path.join(opts.outDir, `${slug}-mobile.png`);
      await mPage.screenshot({ path: mobilePath, fullPage: true });
      savedFiles.push(mobilePath);
      console.log(`mobile  ${route} -> overflow=${overflow}`);
    }
    await mobileCtx.close();
  } finally {
    await browser.close();
  }

  console.log("\nSaved screenshots:");
  for (const file of savedFiles) {
    console.log(`  ${file}`);
  }

  if (failures.length > 0) {
    console.error("\nVerification failures:");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log("\nAll UI checks passed (0 errors, 0 overflow).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
