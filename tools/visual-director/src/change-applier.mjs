import path from "node:path";
import { readFile, realpath, writeFile } from "node:fs/promises";

const ALLOWED_EXTENSIONS = new Set([".css", ".scss", ".sass", ".less", ".html", ".tsx", ".jsx", ".vue", ".svelte"]);
const BLOCKED_PATH_PARTS = new Set([
  "api",
  "server",
  "servers",
  "auth",
  "authentication",
  "database",
  "databases",
  "db",
  "migration",
  "migrations",
  "payment",
  "payments",
  "billing",
  "analytics",
  "tracking"
]);
const BLOCKED_PATH_PATTERN = /(?:^|[\/_.-])(?:api|servers?|auth(?:entication)?|databases?|db|migrations?|payments?|billing|analytics|tracking)(?:[\/_.-]|$)/i;
const RISKY_REPLACEMENT_PATTERN = /\b(?:fetch|axios|prisma|drizzle|stripe|supabase|firebase|segment|analytics)\s*(?:\.|\()/i;

export class StructuredChangeApplier {
  async apply({ targetPath, edits, policy }) {
    if (!Array.isArray(edits) || edits.length === 0) {
      return { applied: [], rejected: [], changedFiles: [] };
    }
    const proposedFiles = edits.map((edit) => String(edit?.file ?? ""));
    const uniqueFiles = new Set(proposedFiles);
    if (uniqueFiles.size !== proposedFiles.length) {
      return {
        applied: [],
        rejected: edits.map((edit) => rejection(edit, "Only one structured edit per file is allowed in a pass.")),
        changedFiles: []
      };
    }
    if (uniqueFiles.size > policy.maxFilesPerPass) {
      return {
        applied: [],
        rejected: edits.map((edit) => rejection(edit, `A pass may contain at most ${policy.maxFilesPerPass} edits.`)),
        changedFiles: []
      };
    }

    const root = await realpath(targetPath);
    const prepared = [];
    const rejected = [];
    for (const edit of edits) {
      try {
        prepared.push(await prepareEdit(root, edit, policy));
      } catch (error) {
        rejected.push(rejection(edit, error.message));
      }
    }
    if (rejected.length) return { applied: [], rejected, changedFiles: [] };

    const originals = new Map(prepared.map((entry) => [entry.absolutePath, entry.original]));
    try {
      for (const entry of prepared) await writeFile(entry.absolutePath, entry.updated, "utf8");
    } catch (error) {
      await Promise.all([...originals].map(([filePath, contents]) => writeFile(filePath, contents, "utf8")));
      throw error;
    }

    return {
      applied: prepared.map((entry) => ({
        kind: "replace_text",
        file: entry.relativePath,
        rationale: entry.rationale,
        beforeLength: entry.expected.length,
        afterLength: entry.replacement.length
      })),
      rejected: [],
      changedFiles: [...new Set(prepared.map((entry) => entry.relativePath))]
    };
  }
}

async function prepareEdit(root, edit, policy) {
  if (!edit || edit.kind !== "replace_text") throw new Error("Only replace_text edits are supported.");
  if (typeof edit.file !== "string" || !edit.file.trim()) throw new Error("Edit file is required.");
  if (typeof edit.expected !== "string" || !edit.expected) throw new Error("Edit expected text is required.");
  if (typeof edit.replacement !== "string") throw new Error("Edit replacement text must be a string.");
  if (edit.expected.length > 20_000 || edit.replacement.length > 20_000) {
    throw new Error("Individual replacements are limited to 20,000 characters.");
  }

  const absolutePath = path.resolve(root, edit.file);
  if (absolutePath !== root && !absolutePath.startsWith(`${root}${path.sep}`)) {
    throw new Error("Edit path escapes the target repository.");
  }
  const relativePath = path.relative(root, absolutePath).replaceAll("\\", "/");
  const parts = relativePath.toLowerCase().split("/");
  if (BLOCKED_PATH_PATTERN.test(relativePath) || parts.some((part) => BLOCKED_PATH_PARTS.has(part.replace(/\.[^.]+$/, "")))) {
    throw new Error("Edit targets a sensitive or out-of-scope path.");
  }
  if (!ALLOWED_EXTENSIONS.has(path.extname(relativePath).toLowerCase())) {
    throw new Error("Edit must target a supported frontend presentation file.");
  }
  if (policy.allowedPaths.length && !policy.allowedPaths.some((allowed) => pathMatches(relativePath, allowed))) {
    throw new Error("Edit path is outside apply.allowedPaths.");
  }
  if (RISKY_REPLACEMENT_PATTERN.test(edit.replacement)) {
    throw new Error("Replacement appears to introduce network, data, auth, payment, or analytics behavior.");
  }

  const resolvedFile = await realpath(absolutePath);
  if (resolvedFile !== root && !resolvedFile.startsWith(`${root}${path.sep}`)) {
    throw new Error("Edit resolves outside the target repository.");
  }
  const original = await readFile(resolvedFile, "utf8");
  const occurrences = original.split(edit.expected).length - 1;
  if (occurrences !== 1) throw new Error(`Expected text must occur exactly once; found ${occurrences}.`);

  return {
    absolutePath: resolvedFile,
    relativePath,
    original,
    updated: original.replace(edit.expected, edit.replacement),
    expected: edit.expected,
    replacement: edit.replacement,
    rationale: String(edit.rationale ?? "Visual refinement")
  };
}

function pathMatches(relativePath, allowed) {
  const normalized = String(allowed).replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/$/, "");
  return relativePath === normalized || relativePath.startsWith(`${normalized}/`);
}

function rejection(edit, reason) {
  return { file: String(edit?.file ?? "unknown"), reason };
}
