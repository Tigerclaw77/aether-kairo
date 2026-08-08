import { spawn, spawnSync } from "node:child_process";

export class LocalServerManager {
  constructor() {
    this.child = null;
    this.logs = [];
  }

  async start(startConfig) {
    if (this.child) throw new Error("A local application process is already running.");
    const launch = resolveLaunch(startConfig.command, startConfig.args);
    this.child = spawn(launch.command, launch.args, {
      cwd: startConfig.cwd,
      env: { ...process.env, ...startConfig.env, PORT: String(startConfig.port) },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      detached: process.platform !== "win32",
      shell: launch.shell
    });
    this.child.stdout?.on("data", (chunk) => this.#record("stdout", chunk));
    this.child.stderr?.on("data", (chunk) => this.#record("stderr", chunk));
    this.child.once("error", (error) => this.#record("error", error.message));

    const baseUrl = `http://127.0.0.1:${startConfig.port}`;
    await waitForHttp(`${baseUrl}${normalizeReadyPath(startConfig.readyPath)}`, startConfig.timeoutMs, () => {
      if (this.child?.exitCode != null) {
        throw new Error(`Application process exited with code ${this.child.exitCode}.\n${this.logText}`);
      }
    });
    return { baseUrl, logs: this.logs };
  }

  async stop() {
    if (!this.child || this.child.exitCode != null) return;
    const pid = this.child.pid;
    if (!pid) return;

    if (process.platform === "win32") {
      this.child.kill();
      await waitForExit(this.child, 2_000);
      if (this.child.exitCode == null && this.child.signalCode == null) {
        spawnSync("taskkill", ["/pid", String(pid), "/t", "/f"], { windowsHide: true, stdio: "ignore" });
      }
    } else {
      try {
        process.kill(-pid, "SIGTERM");
      } catch {
        this.child.kill("SIGTERM");
      }
    }

    await waitForExit(this.child, 3_000);
    if (this.child.exitCode == null && this.child.signalCode == null) {
      throw new Error(`Application process ${pid} did not stop cleanly.`);
    }
  }

  get logText() {
    return this.logs.map((entry) => `[${entry.stream}] ${entry.message}`).join("\n").slice(-20_000);
  }

  #record(stream, value) {
    const message = String(value).trim();
    if (!message) return;
    this.logs.push({ at: new Date().toISOString(), stream, message });
    if (this.logs.length > 200) this.logs.shift();
  }
}

async function waitForExit(child, timeoutMs) {
  if (child.exitCode != null || child.signalCode != null) return;
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, timeoutMs))
  ]);
}

function resolveLaunch(command, args) {
  if (command === "npm" && process.env.npm_execpath) {
    return { command: process.execPath, args: [process.env.npm_execpath, ...args], shell: false };
  }
  if (process.platform === "win32" && /\.(?:cmd|bat)$/i.test(command)) {
    return { command, args, shell: true };
  }
  return { command, args, shell: false };
}

async function waitForHttp(url, timeoutMs, assertRunning) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  while (Date.now() < deadline) {
    assertRunning();
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2_000) });
      if (response.status < 500) return;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Application did not become ready at ${url}: ${lastError?.message ?? "timeout"}`);
}

function normalizeReadyPath(value) {
  return value.startsWith("/") ? value : `/${value}`;
}
