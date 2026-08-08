import path from "node:path";
import { readFile, readdir, stat } from "node:fs/promises";

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".next",
  ".visual-director",
  "node_modules",
  "dist",
  "build",
  "coverage",
  "out"
]);
const STYLE_PATTERN = /(?:^|\/)(?:[^/]+\.)?(?:css|scss|sass|less)$/i;
const COMPONENT_PATTERN = /(?:^|\/)(?:components?|app|pages|src)\/.*\.(?:tsx|jsx|vue|svelte)$/i;
const CONFIG_PATTERN = /(?:tailwind|postcss|vite|next|astro|nuxt|components)\.(?:config\.)?(?:js|mjs|cjs|ts|json)$/i;

export class RepositoryInspector {
  async inspect(targetPath) {
    const packagePath = path.join(targetPath, "package.json");
    const packageJson = await readJsonIfPresent(packagePath);
    const files = await walkFiles(targetPath, 600);
    const relativeFiles = files.map((file) => path.relative(targetPath, file).replaceAll("\\", "/"));
    const dependencies = {
      ...(packageJson?.dependencies ?? {}),
      ...(packageJson?.devDependencies ?? {})
    };
    const styleFiles = relativeFiles.filter((file) => STYLE_PATTERN.test(file)).slice(0, 40);
    const componentFiles = relativeFiles.filter((file) => COMPONENT_PATTERN.test(file)).slice(0, 80);
    const configFiles = relativeFiles.filter((file) => CONFIG_PATTERN.test(file)).slice(0, 30);

    return {
      targetPath,
      packageManager: detectPackageManager(relativeFiles),
      framework: detectFramework(dependencies, relativeFiles),
      scripts: packageJson?.scripts ?? {},
      packageName: packageJson?.name ?? path.basename(targetPath),
      dependencies: Object.keys(dependencies).sort(),
      styleFiles,
      componentFiles,
      configFiles,
      sourceFileCount: relativeFiles.length,
      rootFiles: relativeFiles.filter((file) => !file.includes("/")).slice(0, 80),
      designSystemEvidence: await collectDesignSystemEvidence(targetPath, [...configFiles, ...styleFiles])
    };
  }
}

async function walkFiles(root, limit) {
  const output = [];
  const pending = [root];
  while (pending.length && output.length < limit) {
    const directory = pending.shift();
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith(".env")) continue;
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRECTORIES.has(entry.name)) pending.push(entryPath);
      } else if (entry.isFile()) {
        output.push(entryPath);
        if (output.length >= limit) break;
      }
    }
  }
  return output;
}

function detectPackageManager(files) {
  if (files.includes("pnpm-lock.yaml")) return "pnpm";
  if (files.includes("yarn.lock")) return "yarn";
  if (files.includes("bun.lock") || files.includes("bun.lockb")) return "bun";
  if (files.includes("package-lock.json") || files.includes("npm-shrinkwrap.json")) return "npm";
  return "unknown";
}

function detectFramework(dependencies, files) {
  if (dependencies.next) return "Next.js";
  if (dependencies.nuxt) return "Nuxt";
  if (dependencies["@sveltejs/kit"]) return "SvelteKit";
  if (dependencies.astro) return "Astro";
  if (dependencies.vite) return "Vite";
  if (dependencies["react-scripts"]) return "Create React App";
  if (files.some((file) => file.endsWith(".html"))) return "Static HTML";
  return "Unknown frontend";
}

async function collectDesignSystemEvidence(targetPath, candidates) {
  const evidence = [];
  for (const relativePath of [...new Set(candidates)].slice(0, 8)) {
    const absolutePath = path.join(targetPath, relativePath);
    try {
      if ((await stat(absolutePath)).size > 100_000) continue;
      const text = await readFile(absolutePath, "utf8");
      evidence.push({ path: relativePath, excerpt: text.slice(0, 3_000) });
    } catch {
      // A changing target repository may remove a file while it is being inspected.
    }
  }
  return evidence;
}

async function readJsonIfPresent(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}
