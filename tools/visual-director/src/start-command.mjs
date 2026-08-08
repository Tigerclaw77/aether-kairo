export function inferStartConfig(repository, targetPath) {
  const script = repository.scripts.dev ? "dev" : repository.scripts.start ? "start" : null;
  if (!script) return null;
  const command = repository.packageManager === "unknown" ? "npm" : repository.packageManager;
  const runArgs = command === "bun" ? ["run", script] : ["run", script];
  return {
    command,
    args: runArgs,
    cwd: targetPath,
    port: 4173,
    readyPath: "/",
    timeoutMs: 60_000,
    env: {}
  };
}
